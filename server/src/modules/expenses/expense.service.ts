import prisma from '../../config/database.js';
import { NotFoundError } from '../../shared/utils/errors.js';
import { buildPaginationMeta, getPagination } from '../../shared/utils/response.js';
import { ExpenseCategory } from '@prisma/client';

export class ExpenseService {
  async findAll(query: { page?: string; limit?: string; category?: ExpenseCategory }) {
    const { page, limit, skip } = getPagination(query.page, query.limit);
    const where = { deletedAt: null, ...(query.category && { category: query.category }) };
    const [data, total] = await Promise.all([
      prisma.expense.findMany({ where, skip, take: limit, orderBy: { expenseDate: 'desc' } }),
      prisma.expense.count({ where }),
    ]);
    return { data, pagination: buildPaginationMeta(page, limit, total) };
  }

  async findById(id: string) {
    const expense = await prisma.expense.findFirst({ where: { id, deletedAt: null } });
    if (!expense) throw new NotFoundError('Expense not found');
    return expense;
  }

  async create(input: Record<string, unknown>, createdBy?: string) {
    return prisma.expense.create({
      data: {
        ...input,
        expenseDate: input.expenseDate ? new Date(input.expenseDate as string) : new Date(),
        createdBy,
      } as never,
    });
  }

  async update(id: string, input: Record<string, unknown>, updatedBy?: string) {
    await this.findById(id);
    return prisma.expense.update({ where: { id }, data: { ...input, updatedBy } });
  }

  async softDelete(id: string, updatedBy?: string) {
    await this.findById(id);
    return prisma.expense.update({ where: { id }, data: { deletedAt: new Date(), updatedBy } });
  }
}

export const expenseService = new ExpenseService();
