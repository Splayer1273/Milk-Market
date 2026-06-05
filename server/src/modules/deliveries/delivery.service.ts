import prisma from '../../config/database.js';
import { NotFoundError } from '../../shared/utils/errors.js';
import { buildPaginationMeta, getPagination } from '../../shared/utils/response.js';
import { CustomerStatus, DeliverySlot, DeliveryStatus, InventoryTransactionType } from '@prisma/client';

export class DeliveryService {
  async findAll(query: { page?: string; limit?: string; date?: string; status?: DeliveryStatus; workerId?: string }) {
    const { page, limit, skip } = getPagination(query.page, query.limit);
    const where = {
      ...(query.date && { deliveryDate: new Date(query.date) }),
      ...(query.status && { status: query.status }),
      ...(query.workerId && { workerId: query.workerId }),
    };
    const [data, total] = await Promise.all([
      prisma.delivery.findMany({
        where,
        skip,
        take: limit,
        include: {
          customer: { select: { id: true, name: true, mobile: true, address: true } },
          worker: { include: { user: { select: { name: true } } } },
          route: true,
        },
        orderBy: [{ deliveryDate: 'desc' }, { slot: 'asc' }],
      }),
      prisma.delivery.count({ where }),
    ]);
    return { data, pagination: buildPaginationMeta(page, limit, total) };
  }

  async generateDailySheet(date: string, routeId?: string, createdBy?: string) {
    const deliveryDate = new Date(date);
    const customers = await prisma.customer.findMany({
      where: {
        deletedAt: null,
        status: CustomerStatus.ACTIVE,
        ...(routeId && { routeId }),
      },
      include: { product: true, route: true },
    });

    const deliveries = [];
    for (const customer of customers) {
      const slots: DeliverySlot[] = [];
      if (customer.morningDelivery) slots.push(DeliverySlot.MORNING);
      if (customer.eveningDelivery) slots.push(DeliverySlot.EVENING);

      for (const slot of slots) {
        const existing = await prisma.delivery.findFirst({
          where: { customerId: customer.id, deliveryDate, slot },
        });
        if (!existing) {
          const worker = customer.routeId
            ? await prisma.worker.findFirst({ where: { routeId: customer.routeId, deletedAt: null } })
            : null;
          const delivery = await prisma.delivery.create({
            data: {
              customerId: customer.id,
              workerId: worker?.id,
              routeId: customer.routeId,
              productId: customer.productId,
              quantity: customer.quantity,
              slot,
              deliveryDate,
              createdBy,
            },
            include: { customer: true, worker: true },
          });
          deliveries.push(delivery);
        }
      }
    }
    return deliveries;
  }

  async updateStatus(id: string, status: DeliveryStatus, notes?: string, issueReport?: string, updatedBy?: string) {
    const delivery = await prisma.delivery.findUnique({ where: { id }, include: { customer: true } });
    if (!delivery) throw new NotFoundError('Delivery not found');

    const data: Record<string, unknown> = { status, notes, issueReport, updatedBy };
    if (status === DeliveryStatus.DELIVERED) {
      data.deliveredAt = new Date();
      if (delivery.productId) {
        const product = await prisma.product.findUnique({ where: { id: delivery.productId } });
        if (product) {
          await prisma.$transaction([
            prisma.product.update({ where: { id: product.id }, data: { stock: product.stock - delivery.quantity } }),
            prisma.inventoryTransaction.create({
              data: {
                productId: product.id,
                type: InventoryTransactionType.DELIVERY,
                quantity: delivery.quantity,
                stockBefore: product.stock,
                stockAfter: product.stock - delivery.quantity,
                referenceId: id,
                createdBy: updatedBy,
              },
            }),
          ]);
        }
      }
    }

    return prisma.delivery.update({ where: { id }, data: data as never, include: { customer: true, worker: true } });
  }

  async assignWorker(id: string, workerId: string, updatedBy?: string) {
    return prisma.delivery.update({
      where: { id },
      data: { workerId, updatedBy },
      include: { worker: { include: { user: { select: { name: true } } } } },
    });
  }

  async getWorkerDeliveries(workerId: string, date?: string) {
    return prisma.delivery.findMany({
      where: {
        workerId,
        ...(date && { deliveryDate: new Date(date) }),
      },
      include: { customer: { select: { id: true, name: true, mobile: true, address: true, quantity: true } } },
      orderBy: { slot: 'asc' },
    });
  }
}

export const deliveryService = new DeliveryService();
