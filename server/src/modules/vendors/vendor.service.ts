import prisma from '../../config/database.js';
import { NotFoundError } from '../../shared/utils/errors.js';
import { buildPaginationMeta, getPagination } from '../../shared/utils/response.js';

export class VendorService {
  async findAll(query: { page?: string; limit?: string; search?: string }) {
    const { page, limit, skip } = getPagination(query.page, query.limit);
    const where = {
      deletedAt: null,
      ...(query.search && { name: { contains: query.search, mode: 'insensitive' as const } }),
    };
    const [data, total] = await Promise.all([
      prisma.vendor.findMany({ where, skip, take: limit, orderBy: { name: 'asc' } }),
      prisma.vendor.count({ where }),
    ]);
    return { data, pagination: buildPaginationMeta(page, limit, total) };
  }

  async findById(id: string) {
    const vendor = await prisma.vendor.findFirst({
      where: { id, deletedAt: null },
      include: {
        ledgerEntries: { take: 50, orderBy: { createdAt: 'desc' } },
        vendorPayments: { take: 20, orderBy: { paymentDate: 'desc' } },
      },
    });
    if (!vendor) throw new NotFoundError('Vendor not found');
    return vendor;
  }

  async create(input: Record<string, unknown>, createdBy?: string) {
    return prisma.vendor.create({ data: { ...input, createdBy } as never });
  }

  async update(id: string, input: Record<string, unknown>, updatedBy?: string) {
    await this.findById(id);
    return prisma.vendor.update({ where: { id }, data: { ...input, updatedBy } });
  }

  async addLedgerEntry(vendorId: string, description: string, debit: number, credit: number, referenceId?: string, createdBy?: string) {
    const vendor = await this.findById(vendorId);
    const lastEntry = vendor.ledgerEntries[0];
    const prevBalance = lastEntry?.balance ?? 0;
    const balance = prevBalance + debit - credit;
    return prisma.vendorLedgerEntry.create({
      data: { vendorId, description, debit, credit, balance, referenceId, createdBy },
    });
  }

  async recordPayment(vendorId: string, amount: number, notes?: string, createdBy?: string) {
    const vendor = await this.findById(vendorId);
    const prevBalance = vendor.ledgerEntries[0]?.balance ?? 0;
    const balance = prevBalance - amount;
    const [payment] = await prisma.$transaction([
      prisma.vendorPayment.create({ data: { vendorId, amount, notes, createdBy } }),
      prisma.vendorLedgerEntry.create({
        data: {
          vendorId,
          description: `Payment received - ${notes || 'N/A'}`,
          debit: 0,
          credit: amount,
          balance,
          createdBy,
        },
      }),
    ]);
    return payment;
  }

  async softDelete(id: string, updatedBy?: string) {
    await this.findById(id);
    return prisma.vendor.update({ where: { id }, data: { deletedAt: new Date(), updatedBy } });
  }
}

export const vendorService = new VendorService();
