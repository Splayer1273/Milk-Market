import prisma from '../../config/database.js';
import { NotFoundError } from '../../shared/utils/errors.js';
import { buildPaginationMeta, getPagination } from '../../shared/utils/response.js';

export class ProductService {
  async findAll(query: { page?: string; limit?: string; search?: string; lowStock?: string }) {
    const { page, limit, skip } = getPagination(query.page, query.limit);
    const where = {
      deletedAt: null,
      ...(query.search && {
        OR: [
          { name: { contains: query.search, mode: 'insensitive' as const } },
          { brand: { contains: query.search, mode: 'insensitive' as const } },
        ],
      }),
      ...(query.lowStock === 'true' && { stock: { lte: prisma.product.fields.lowStockThreshold } }),
    };
    const [data, total] = await Promise.all([
      prisma.product.findMany({ where, skip, take: limit, orderBy: { name: 'asc' } }),
      prisma.product.count({ where }),
    ]);
    return { data, pagination: buildPaginationMeta(page, limit, total) };
  }

  async findById(id: string) {
    const product = await prisma.product.findFirst({ where: { id, deletedAt: null } });
    if (!product) throw new NotFoundError('Product not found');
    return product;
  }

  async create(input: Record<string, unknown>, createdBy?: string) {
    return prisma.product.create({ data: { ...input, createdBy } as never });
  }

  async update(id: string, input: Record<string, unknown>, updatedBy?: string) {
    await this.findById(id);
    return prisma.product.update({ where: { id }, data: { ...input, updatedBy } });
  }

  async getLowStock() {
    const products = await prisma.product.findMany({
      where: { deletedAt: null, isActive: true },
    });
    return products.filter((p) => p.stock <= p.lowStockThreshold);
  }

  async softDelete(id: string, updatedBy?: string) {
    await this.findById(id);
    return prisma.product.update({ where: { id }, data: { deletedAt: new Date(), isActive: false, updatedBy } });
  }
}

export const productService = new ProductService();
