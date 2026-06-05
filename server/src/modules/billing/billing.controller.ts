import { Request, Response, NextFunction } from 'express';
import { billingService } from './billing.service.js';
import { sendSuccess, sendCreated } from '../../shared/utils/response.js';
import { getId } from '../../shared/utils/params.js';
import prisma from '../../config/database.js';
import { Role } from '@prisma/client';

export const billingController = {
  list: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const query = { ...req.query } as Record<string, string>;
      if (req.user?.role === Role.CUSTOMER) {
        const customer = await prisma.customer.findFirst({ where: { userId: req.user.userId } });
        if (customer) query.customerId = customer.id;
      }
      const r = await billingService.findAll(query as never);
      sendSuccess(res, r.data, 'Bills fetched', 200, r.pagination);
    } catch (e) {
      next(e);
    }
  },
  getById: async (req: Request, res: Response, next: NextFunction) => {
    try { sendSuccess(res, await billingService.findById(getId(req))); } catch (e) { next(e); }
  },
  generate: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { customerId, month, year } = req.body;
      const result = customerId
        ? await billingService.generateForCustomer(customerId, month, year, req.user?.userId)
        : await billingService.generateMonthly(month, year, req.user?.userId);
      sendCreated(res, result, 'Bill(s) generated');
    } catch (e) { next(e); }
  },
  downloadPdf: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const pdf = await billingService.generatePdf(getId(req));
      const bill = await billingService.findById(getId(req));
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `attachment; filename="${bill.invoiceNumber}.pdf"`);
      res.send(pdf);
    } catch (e) { next(e); }
  },
  send: async (req: Request, res: Response, next: NextFunction) => {
    try { sendSuccess(res, await billingService.sendInvoice(getId(req)), 'Invoice sent'); } catch (e) { next(e); }
  },
};
