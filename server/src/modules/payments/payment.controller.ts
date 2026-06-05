import { Request, Response, NextFunction } from 'express';
import { paymentService } from './payment.service.js';
import { sendSuccess, sendCreated } from '../../shared/utils/response.js';
import prisma from '../../config/database.js';

export const paymentController = {
  list: async (req: Request, res: Response, next: NextFunction) => {
    try { const r = await paymentService.findAll(req.query as never); sendSuccess(res, r.data, 'Payments fetched', 200, r.pagination); } catch (e) { next(e); }
  },
  myPayments: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const customer = await prisma.customer.findFirst({ where: { userId: req.user!.userId } });
      if (!customer) return sendSuccess(res, [], 'No customer profile');
      const r = await paymentService.findByCustomer(customer.id, req.query as never);
      sendSuccess(res, r.data, 'Payments fetched', 200, r.pagination);
    } catch (e) {
      next(e);
    }
  },
  createOrder: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const customer = await prisma.customer.findFirst({ where: { userId: req.user!.userId } });
      const customerId = customer?.id || req.body.customerId;
      sendCreated(res, await paymentService.createOrder(req.body.billId, customerId), 'Order created');
    } catch (e) { next(e); }
  },
  verify: async (req: Request, res: Response, next: NextFunction) => {
    try {
      sendSuccess(res, await paymentService.verifyPayment(req.body.razorpayOrderId, req.body.razorpayPaymentId, req.body.razorpaySignature), 'Payment verified');
    } catch (e) { next(e); }
  },
  webhook: async (req: Request, res: Response, next: NextFunction) => {
    try {
      sendSuccess(res, await paymentService.handleWebhook(req.body, req.headers['x-razorpay-signature'] as string), 'Webhook processed');
    } catch (e) { next(e); }
  },
};
