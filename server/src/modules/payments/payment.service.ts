import Razorpay from 'razorpay';
import crypto from 'crypto';
import prisma from '../../config/database.js';
import { env } from '../../config/env.js';
import { NotFoundError, AppError } from '../../shared/utils/errors.js';
import { buildPaginationMeta, getPagination } from '../../shared/utils/response.js';
import { BillStatus, PaymentStatus } from '@prisma/client';

const razorpay = env.razorpay.keyId
  ? new Razorpay({ key_id: env.razorpay.keyId, key_secret: env.razorpay.keySecret })
  : null;

export class PaymentService {
  async findByCustomer(customerId: string, query: { page?: string; limit?: string }) {
    const { page, limit, skip } = getPagination(query.page, query.limit);
    const where = { customerId };
    const [data, total] = await Promise.all([
      prisma.payment.findMany({
        where,
        skip,
        take: limit,
        include: { bill: { select: { invoiceNumber: true, month: true, year: true } } },
        orderBy: { createdAt: 'desc' },
      }),
      prisma.payment.count({ where }),
    ]);
    return { data, pagination: buildPaginationMeta(page, limit, total) };
  }

  async findAll(query: { page?: string; limit?: string; status?: PaymentStatus }) {
    const { page, limit, skip } = getPagination(query.page, query.limit);
    const where = { ...(query.status && { status: query.status }) };
    const [data, total] = await Promise.all([
      prisma.payment.findMany({
        where,
        skip,
        take: limit,
        include: { customer: { select: { name: true, mobile: true } }, bill: { select: { invoiceNumber: true } } },
        orderBy: { createdAt: 'desc' },
      }),
      prisma.payment.count({ where }),
    ]);
    return { data, pagination: buildPaginationMeta(page, limit, total) };
  }

  async createOrder(billId: string, customerId: string) {
    const bill = await prisma.bill.findFirst({ where: { id: billId, customerId, deletedAt: null } });
    if (!bill) throw new NotFoundError('Bill not found');
    if (bill.status === BillStatus.PAID) throw new AppError('Bill already paid');

    if (!razorpay) {
      const payment = await prisma.payment.create({
        data: { billId, customerId, amount: bill.total, status: PaymentStatus.PENDING, razorpayOrderId: `demo_order_${Date.now()}` },
      });
      return { orderId: payment.razorpayOrderId, amount: bill.total * 100, currency: 'INR', keyId: 'demo', paymentId: payment.id };
    }

    const order = await razorpay.orders.create({
      amount: Math.round(bill.total * 100),
      currency: 'INR',
      receipt: bill.invoiceNumber,
    });

    const payment = await prisma.payment.create({
      data: { billId, customerId, amount: bill.total, status: PaymentStatus.PENDING, razorpayOrderId: order.id },
    });

    return { orderId: order.id, amount: order.amount, currency: order.currency, keyId: env.razorpay.keyId, paymentId: payment.id };
  }

  async verifyPayment(razorpayOrderId: string, razorpayPaymentId: string, razorpaySignature: string) {
    const expected = crypto
      .createHmac('sha256', env.razorpay.keySecret)
      .update(`${razorpayOrderId}|${razorpayPaymentId}`)
      .digest('hex');

    if (razorpay && expected !== razorpaySignature) throw new AppError('Invalid payment signature');

    const payment = await prisma.payment.findFirst({ where: { razorpayOrderId } });
    if (!payment) throw new NotFoundError('Payment not found');

    await prisma.$transaction([
      prisma.payment.update({
        where: { id: payment.id },
        data: { status: PaymentStatus.PAID, razorpayPaymentId, razorpaySignature, paidAt: new Date() },
      }),
      ...(payment.billId
        ? [
            prisma.bill.update({
              where: { id: payment.billId },
              data: { status: BillStatus.PAID, paidAt: new Date() },
            }),
          ]
        : []),
    ]);

    return prisma.payment.findUnique({ where: { id: payment.id }, include: { bill: true } });
  }

  async handleWebhook(body: Record<string, unknown>, signature: string) {
    if (env.razorpay.webhookSecret) {
      const expected = crypto.createHmac('sha256', env.razorpay.webhookSecret).update(JSON.stringify(body)).digest('hex');
      if (expected !== signature) throw new AppError('Invalid webhook signature');
    }
    const event = body as { event: string; payload: { payment: { entity: { order_id: string; id: string } } } };
    if (event.event === 'payment.captured') {
      const { order_id, id } = event.payload.payment.entity;
      await this.verifyPayment(order_id, id, 'webhook');
    }
    return { received: true };
  }
}

export const paymentService = new PaymentService();
