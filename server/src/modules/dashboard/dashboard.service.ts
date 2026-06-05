import prisma from '../../config/database.js';
import { BillStatus, DeliveryStatus } from '@prisma/client';

export class DashboardService {
  async getWorkerDashboard(userId: string) {
    const worker = await prisma.worker.findFirst({
      where: { userId, deletedAt: null },
      include: { route: true, user: { select: { name: true } } },
    });

    if (!worker) {
      return {
        stats: { routeName: 'Unassigned', todayTotal: 0, delivered: 0, pending: 0, missed: 0 },
        deliveries: [],
      };
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const deliveries = await prisma.delivery.findMany({
      where: { workerId: worker.id, deliveryDate: today },
      include: {
        customer: { select: { id: true, name: true, mobile: true, address: true, quantity: true } },
      },
      orderBy: { slot: 'asc' },
    });

    const delivered = deliveries.filter((d) => d.status === DeliveryStatus.DELIVERED).length;
    const pending = deliveries.filter((d) => d.status === DeliveryStatus.PENDING).length;
    const missed = deliveries.filter((d) => d.status === DeliveryStatus.MISSED).length;

    const lastAttendance = await prisma.attendance.findFirst({
      where: { workerId: worker.id },
      orderBy: { date: 'desc' },
    });

    return {
      stats: {
        routeName: worker.route?.name ?? 'Unassigned',
        todayTotal: deliveries.length,
        delivered,
        pending,
        missed,
        attendanceToday: lastAttendance?.status ?? null,
      },
      deliveries,
    };
  }

  async getCustomerDashboard(userId: string) {
    const customer = await prisma.customer.findFirst({
      where: { userId, deletedAt: null },
      include: { product: true, route: true },
    });

    if (!customer) {
      return {
        stats: { nextDelivery: '—', currentBill: 0, billStatus: '—', monthlyConsumption: 0 },
        subscription: null,
        recentBills: [],
        currentBillId: null,
      };
    }

    const now = new Date();
    const month = now.getMonth() + 1;
    const year = now.getFullYear();

    const currentBill = await prisma.bill.findFirst({
      where: {
        customerId: customer.id,
        month,
        year,
        deletedAt: null,
        status: { not: BillStatus.PAID },
      },
      orderBy: { createdAt: 'desc' },
    });

    const recentBills = await prisma.bill.findMany({
      where: { customerId: customer.id, deletedAt: null },
      take: 5,
      orderBy: [{ year: 'desc' }, { month: 'desc' }],
    });

    const monthStart = new Date(year, month - 1, 1);
    const monthEnd = new Date(year, month, 0);
    const monthlyConsumption = await prisma.delivery.aggregate({
      where: {
        customerId: customer.id,
        status: DeliveryStatus.DELIVERED,
        deliveryDate: { gte: monthStart, lte: monthEnd },
      },
      _sum: { quantity: true },
    });

    const nextSlot = customer.morningDelivery ? 'Morning' : customer.eveningDelivery ? 'Evening' : '—';
    const nextDelivery =
      customer.status === 'ACTIVE' ? `Today · ${nextSlot}` : customer.status === 'PAUSED' ? 'Paused' : 'Suspended';

    return {
      stats: {
        nextDelivery,
        currentBill: currentBill?.total ?? 0,
        billStatus: currentBill?.status ?? 'No bill',
        monthlyConsumption: monthlyConsumption._sum.quantity ?? 0,
      },
      subscription: {
        product: customer.product ? `${customer.product.brand} ${customer.product.name}` : null,
        quantity: customer.quantity,
        morningDelivery: customer.morningDelivery,
        eveningDelivery: customer.eveningDelivery,
      },
      recentBills,
      currentBillId: currentBill?.id ?? null,
      customerStatus: customer.status,
    };
  }
}

export const dashboardService = new DashboardService();
