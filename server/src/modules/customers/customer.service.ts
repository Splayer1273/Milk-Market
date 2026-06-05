import bcrypt from 'bcryptjs';
import prisma from '../../config/database.js';
import { ConflictError, NotFoundError } from '../../shared/utils/errors.js';
import { buildPaginationMeta, getPagination } from '../../shared/utils/response.js';
import type { CreateCustomerInput, UpdateCustomerInput } from './customer.validator.js';
import { CustomerStatus, Role } from '@prisma/client';

export class CustomerRepository {
  async findMany(filters: {
    search?: string;
    status?: CustomerStatus;
    routeId?: string;
    area?: string;
    page?: string;
    limit?: string;
  }) {
    const { page, limit, skip } = getPagination(filters.page, filters.limit);
    const where = {
      deletedAt: null,
      ...(filters.status && { status: filters.status }),
      ...(filters.routeId && { routeId: filters.routeId }),
      ...(filters.area && { area: { contains: filters.area, mode: 'insensitive' as const } }),
      ...(filters.search && {
        OR: [
          { name: { contains: filters.search, mode: 'insensitive' as const } },
          { mobile: { contains: filters.search } },
          { address: { contains: filters.search, mode: 'insensitive' as const } },
        ],
      }),
    };

    const [data, total] = await Promise.all([
      prisma.customer.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          route: { select: { id: true, name: true } },
          product: { select: { id: true, name: true, brand: true, sellingPrice: true } },
        },
      }),
      prisma.customer.count({ where }),
    ]);

    return { data, pagination: buildPaginationMeta(page, limit, total) };
  }

  async findByUserId(userId: string) {
    const customer = await prisma.customer.findFirst({
      where: { userId, deletedAt: null },
      include: { route: true, product: true },
    });
    if (!customer) throw new NotFoundError('Customer profile not found');
    return customer;
  }

  async findById(id: string) {
    const customer = await prisma.customer.findFirst({
      where: { id, deletedAt: null },
      include: {
        route: true,
        product: true,
        user: { select: { id: true, email: true } },
      },
    });
    if (!customer) throw new NotFoundError('Customer not found');
    return customer;
  }

  async create(input: CreateCustomerInput, createdBy?: string) {
    const existing = await prisma.customer.findFirst({ where: { mobile: input.mobile, deletedAt: null } });
    if (existing) throw new ConflictError('Customer with this mobile already exists');

    let userId: string | undefined;
    if (input.createLogin && input.password) {
      const passwordHash = await bcrypt.hash(input.password, 12);
      const user = await prisma.user.create({
        data: {
          name: input.name,
          mobile: input.mobile,
          passwordHash,
          role: Role.CUSTOMER,
          createdBy,
        },
      });
      userId = user.id;
    }

    return prisma.customer.create({
      data: {
        name: input.name,
        mobile: input.mobile,
        address: input.address,
        area: input.area,
        routeId: input.routeId,
        productId: input.productId,
        quantity: input.quantity,
        morningDelivery: input.morningDelivery,
        eveningDelivery: input.eveningDelivery,
        notes: input.notes,
        userId,
        createdBy,
      },
      include: { route: true, product: true },
    });
  }

  async update(id: string, input: UpdateCustomerInput, updatedBy?: string) {
    await this.findById(id);
    return prisma.customer.update({
      where: { id },
      data: { ...input, updatedBy },
      include: { route: true, product: true },
    });
  }

  async updateStatus(id: string, status: CustomerStatus, updatedBy?: string) {
    await this.findById(id);
    return prisma.customer.update({ where: { id }, data: { status, updatedBy } });
  }

  async softDelete(id: string, updatedBy?: string) {
    await this.findById(id);
    return prisma.customer.update({
      where: { id },
      data: { deletedAt: new Date(), status: CustomerStatus.SUSPENDED, updatedBy },
    });
  }

  async exportAll() {
    return prisma.customer.findMany({
      where: { deletedAt: null },
      include: { route: true, product: true },
      orderBy: { name: 'asc' },
    });
  }
}

export const customerRepository = new CustomerRepository();

export class CustomerService {
  private repo = customerRepository;

  findAll = (filters: Parameters<CustomerRepository['findMany']>[0]) => this.repo.findMany(filters);
  findById = (id: string) => this.repo.findById(id);
  findByUserId = (userId: string) => this.repo.findByUserId(userId);
  create = (input: CreateCustomerInput, userId?: string) => this.repo.create(input, userId);
  update = (id: string, input: UpdateCustomerInput, userId?: string) => this.repo.update(id, input, userId);
  suspend = (id: string, userId?: string) => this.repo.updateStatus(id, CustomerStatus.SUSPENDED, userId);
  pause = (id: string, userId?: string) => this.repo.updateStatus(id, CustomerStatus.PAUSED, userId);
  resume = (id: string, userId?: string) => this.repo.updateStatus(id, CustomerStatus.ACTIVE, userId);
  delete = (id: string, userId?: string) => this.repo.softDelete(id, userId);
  export = () => this.repo.exportAll();
}

export const customerService = new CustomerService();
