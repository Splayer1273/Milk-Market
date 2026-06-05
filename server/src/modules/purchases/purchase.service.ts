import prisma from '../../config/database.js';
import { AppError, NotFoundError } from '../../shared/utils/errors.js';
import { buildPaginationMeta, getPagination } from '../../shared/utils/response.js';
import { InventoryTransactionType } from '@prisma/client';

async function updateStock(productId: string, quantity: number, type: InventoryTransactionType, referenceId: string, createdBy?: string) {
  const product = await prisma.product.findUnique({ where: { id: productId } });
  if (!product) throw new NotFoundError('Product not found');

  const delta = type === InventoryTransactionType.PURCHASE_RETURN ? -quantity : quantity;
  const stockAfter = product.stock + delta;
  if (stockAfter < 0) throw new AppError('Insufficient stock', 400);

  await prisma.$transaction([
    prisma.product.update({ where: { id: productId }, data: { stock: stockAfter } }),
    prisma.inventoryTransaction.create({
      data: {
        productId,
        type,
        quantity,
        stockBefore: product.stock,
        stockAfter,
        referenceId,
        createdBy,
      },
    }),
  ]);
}

export class PurchaseService {
  async findAll(query: { page?: string; limit?: string }) {
    const { page, limit, skip } = getPagination(query.page, query.limit);
    const where = { deletedAt: null };
    const [data, total] = await Promise.all([
      prisma.purchase.findMany({
        where,
        skip,
        take: limit,
        include: { vendor: true, product: true },
        orderBy: { purchaseDate: 'desc' },
      }),
      prisma.purchase.count({ where }),
    ]);
    return { data, pagination: buildPaginationMeta(page, limit, total) };
  }

  async create(input: { vendorId: string; productId: string; quantity: number; rate: number; billUrl?: string; notes?: string }, createdBy?: string) {
    const total = input.quantity * input.rate;
    const purchase = await prisma.purchase.create({
      data: { ...input, total, createdBy },
      include: { vendor: true, product: true },
    });
    await updateStock(input.productId, input.quantity, InventoryTransactionType.PURCHASE, purchase.id, createdBy);
    await prisma.vendorLedgerEntry.create({
      data: {
        vendorId: input.vendorId,
        description: `Purchase - ${purchase.product?.name || input.productId}`,
        debit: total,
        credit: 0,
        balance: total,
        referenceId: purchase.id,
        createdBy,
      },
    });
    return purchase;
  }

  async createReturn(input: { vendorId: string; productId: string; quantity: number; rate: number; notes?: string }, createdBy?: string) {
    const total = input.quantity * input.rate;
    const ret = await prisma.purchaseReturn.create({ data: { ...input, total, createdBy } });
    await updateStock(input.productId, input.quantity, InventoryTransactionType.PURCHASE_RETURN, ret.id, createdBy);
    return ret;
  }
}

export const purchaseService = new PurchaseService();
