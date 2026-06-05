import prisma from '../../config/database.js';
import { NotFoundError } from '../../shared/utils/errors.js';

export class DeliveryRouteService {
  async findAll() {
    return prisma.deliveryRoute.findMany({
      where: { deletedAt: null },
      select: {
        id: true,
        name: true,
        description: true,
        area: true,
        isActive: true,
        createdAt: true,
      },
      orderBy: { name: 'asc' },
    });
  }

  async findById(id: string) {
    const route = await prisma.deliveryRoute.findFirst({
      where: { id, deletedAt: null },
      include: {
        customers: { where: { deletedAt: null }, select: { id: true, name: true, area: true } },
        workers: { where: { deletedAt: null }, include: { user: { select: { name: true } } } },
      },
    });
    if (!route) throw new NotFoundError('Route not found');
    return route;
  }

  async create(input: { name: string; description?: string; area?: string }, createdBy?: string) {
    return prisma.deliveryRoute.create({
      data: { ...input, createdBy },
    });
  }

  async update(id: string, input: { name?: string; description?: string; area?: string }, updatedBy?: string) {
    await this.findById(id);
    return prisma.deliveryRoute.update({
      where: { id },
      data: { ...input, updatedBy },
    });
  }

  async softDelete(id: string, updatedBy?: string) {
    await this.findById(id);
    return prisma.deliveryRoute.update({
      where: { id },
      data: { deletedAt: new Date(), updatedBy },
    });
  }
}

export const deliveryRouteService = new DeliveryRouteService();
