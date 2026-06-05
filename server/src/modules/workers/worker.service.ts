import bcrypt from 'bcryptjs';
import prisma from '../../config/database.js';
import { ConflictError, NotFoundError } from '../../shared/utils/errors.js';
import { buildPaginationMeta, getPagination } from '../../shared/utils/response.js';
import { Role, AttendanceStatus } from '@prisma/client';

export class WorkerService {
  async findAll(query: { page?: string; limit?: string; search?: string }) {
    const { page, limit, skip } = getPagination(query.page, query.limit);
    const where = {
      deletedAt: null,
      ...(query.search && {
        user: {
          OR: [
            { name: { contains: query.search, mode: 'insensitive' as const } },
            { mobile: { contains: query.search } },
          ],
        },
      }),
    };

    const [data, total] = await Promise.all([
      prisma.worker.findMany({
        where,
        skip,
        take: limit,
        include: {
          user: { select: { id: true, name: true, mobile: true, isActive: true } },
          route: { select: { id: true, name: true } },
        },
        orderBy: { createdAt: 'desc' },
      }),
      prisma.worker.count({ where }),
    ]);

    return { data, pagination: buildPaginationMeta(page, limit, total) };
  }

  async findById(id: string) {
    const worker = await prisma.worker.findFirst({
      where: { id, deletedAt: null },
      include: {
        user: { select: { id: true, name: true, mobile: true, email: true } },
        route: true,
        attendances: { take: 30, orderBy: { date: 'desc' } },
        salaryRecords: { take: 12, orderBy: [{ year: 'desc' }, { month: 'desc' }] },
      },
    });
    if (!worker) throw new NotFoundError('Worker not found');
    return worker;
  }

  async create(input: {
    name: string;
    mobile: string;
    password: string;
    address?: string;
    joiningDate: string;
    salary: number;
    routeId?: string;
  }, createdBy?: string) {
    const existing = await prisma.user.findFirst({ where: { mobile: input.mobile, deletedAt: null } });
    if (existing) throw new ConflictError('Mobile already registered');

    const passwordHash = await bcrypt.hash(input.password, 12);
    return prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          name: input.name,
          mobile: input.mobile,
          passwordHash,
          role: Role.WORKER,
          createdBy,
        },
      });
      return tx.worker.create({
        data: {
          userId: user.id,
          address: input.address,
          joiningDate: new Date(input.joiningDate),
          salary: input.salary,
          routeId: input.routeId,
          createdBy,
        },
        include: { user: { select: { id: true, name: true, mobile: true } }, route: true },
      });
    });
  }

  async update(id: string, input: Record<string, unknown>, updatedBy?: string) {
    await this.findById(id);
    const { name, mobile, ...workerData } = input as { name?: string; mobile?: string; [key: string]: unknown };
    const worker = await prisma.worker.findUnique({ where: { id } });
    if (name || mobile) {
      await prisma.user.update({
        where: { id: worker!.userId },
        data: { ...(name && { name }), ...(mobile && { mobile }) },
      });
    }
    return prisma.worker.update({
      where: { id },
      data: { ...workerData, updatedBy },
      include: { user: { select: { id: true, name: true, mobile: true } }, route: true },
    });
  }

  async assignRoute(id: string, routeId: string, updatedBy?: string) {
    await this.findById(id);
    return prisma.worker.update({
      where: { id },
      data: { routeId, updatedBy },
      include: { route: true },
    });
  }

  async markAttendance(workerId: string, date: string, status: AttendanceStatus, notes?: string, createdBy?: string) {
    return prisma.attendance.upsert({
      where: { workerId_date: { workerId, date: new Date(date) } },
      create: { workerId, date: new Date(date), status, notes, createdBy },
      update: { status, notes, updatedBy: createdBy },
    });
  }

  async generateSalary(workerId: string, month: number, year: number, deductions = 0, bonus = 0, createdBy?: string) {
    const worker = await this.findById(workerId);
    const presentDays = await prisma.attendance.count({
      where: { workerId, status: AttendanceStatus.PRESENT, date: { gte: new Date(year, month - 1, 1), lt: new Date(year, month, 1) } },
    });
    const daysInMonth = new Date(year, month, 0).getDate();
    const baseSalary = (worker.salary / daysInMonth) * presentDays;
    const netSalary = baseSalary - deductions + bonus;

    return prisma.salaryRecord.upsert({
      where: { workerId_month_year: { workerId, month, year } },
      create: { workerId, month, year, baseSalary, deductions, bonus, netSalary, createdBy },
      update: { baseSalary, deductions, bonus, netSalary, updatedBy: createdBy },
    });
  }

  async softDelete(id: string, updatedBy?: string) {
    const worker = await this.findById(id);
    await prisma.user.update({ where: { id: worker.userId }, data: { isActive: false, deletedAt: new Date() } });
    return prisma.worker.update({ where: { id }, data: { deletedAt: new Date(), updatedBy } });
  }
}

export const workerService = new WorkerService();
