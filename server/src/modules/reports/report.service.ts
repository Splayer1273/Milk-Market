import prisma from '../../config/database.js';
import { BillStatus, DeliveryStatus, PaymentStatus } from '@prisma/client';

export class ReportService {
  async getDashboard() {
    const now = new Date();
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const monthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0);

    const [
      totalCustomers,
      totalWorkers,
      totalVendors,
      activeCustomers,
      revenueAgg,
      expenseAgg,
      pendingBills,
      pendingVendorPayments,
      products,
      recentDeliveries,
      recentPayments,
    ] = await Promise.all([
      prisma.customer.count({ where: { deletedAt: null } }),
      prisma.worker.count({ where: { deletedAt: null } }),
      prisma.vendor.count({ where: { deletedAt: null } }),
      prisma.customer.count({ where: { deletedAt: null, status: 'ACTIVE' } }),
      prisma.payment.aggregate({ where: { status: PaymentStatus.PAID, paidAt: { gte: monthStart, lte: monthEnd } }, _sum: { amount: true } }),
      prisma.expense.aggregate({ where: { expenseDate: { gte: monthStart, lte: monthEnd }, deletedAt: null }, _sum: { amount: true } }),
      prisma.bill.count({ where: { status: { in: [BillStatus.GENERATED, BillStatus.SENT, BillStatus.OVERDUE] }, deletedAt: null } }),
      prisma.vendorLedgerEntry.findMany({ orderBy: { createdAt: 'desc' }, take: 1 }),
      prisma.product.findMany({ where: { deletedAt: null, isActive: true }, select: { id: true, name: true, brand: true, stock: true, lowStockThreshold: true } }),
      prisma.delivery.findMany({ take: 10, orderBy: { createdAt: 'desc' }, include: { customer: { select: { name: true } } } }),
      prisma.payment.findMany({ take: 10, orderBy: { createdAt: 'desc' }, include: { customer: { select: { name: true } } } }),
    ]);

    const revenue = revenueAgg._sum.amount || 0;
    const expenses = expenseAgg._sum.amount || 0;

    return {
      totalCustomers,
      activeCustomers,
      totalWorkers,
      totalVendors,
      revenue,
      expenses,
      profit: revenue - expenses,
      pendingBills,
      pendingVendorPayments: pendingVendorPayments[0]?.balance || 0,
      stockStatus: products,
      recentDeliveries,
      recentPayments,
    };
  }

  async getDailyDeliveryReport(date: string) {
    const deliveryDate = new Date(date);
    const deliveries = await prisma.delivery.findMany({
      where: { deliveryDate },
      include: { customer: true, worker: { include: { user: { select: { name: true } } } } },
    });
    const summary = {
      total: deliveries.length,
      delivered: deliveries.filter((d) => d.status === DeliveryStatus.DELIVERED).length,
      pending: deliveries.filter((d) => d.status === DeliveryStatus.PENDING).length,
      missed: deliveries.filter((d) => d.status === DeliveryStatus.MISSED).length,
    };
    return { summary, deliveries };
  }

  async getMonthlyRevenue(month: number, year: number) {
    const start = new Date(year, month - 1, 1);
    const end = new Date(year, month, 0);
    const payments = await prisma.payment.findMany({
      where: { status: PaymentStatus.PAID, paidAt: { gte: start, lte: end } },
      include: { customer: { select: { name: true } } },
    });
    const total = payments.reduce((sum, p) => sum + p.amount, 0);
    return { total, payments };
  }

  async getMonthlyExpenses(month: number, year: number) {
    const start = new Date(year, month - 1, 1);
    const end = new Date(year, month, 0);
    const expenses = await prisma.expense.findMany({
      where: { expenseDate: { gte: start, lte: end }, deletedAt: null },
    });
    const byCategory = expenses.reduce((acc, e) => {
      acc[e.category] = (acc[e.category] || 0) + e.amount;
      return acc;
    }, {} as Record<string, number>);
    return { total: expenses.reduce((s, e) => s + e.amount, 0), byCategory, expenses };
  }

  async getProfitReport(month: number, year: number) {
    const [revenue, expenseData] = await Promise.all([
      this.getMonthlyRevenue(month, year),
      this.getMonthlyExpenses(month, year),
    ]);
    return { revenue: revenue.total, expenses: expenseData.total, profit: revenue.total - expenseData.total };
  }

  async getCustomerOutstanding() {
    return prisma.bill.findMany({
      where: { status: { in: [BillStatus.GENERATED, BillStatus.SENT, BillStatus.OVERDUE] }, deletedAt: null },
      include: { customer: { select: { id: true, name: true, mobile: true } } },
      orderBy: { total: 'desc' },
    });
  }

  async getVendorOutstanding() {
    const vendors = await prisma.vendor.findMany({ where: { deletedAt: null }, include: { ledgerEntries: { take: 1, orderBy: { createdAt: 'desc' } } } });
    return vendors.map((v) => ({ id: v.id, name: v.name, outstanding: v.ledgerEntries[0]?.balance || 0 }));
  }
}

export const reportService = new ReportService();
