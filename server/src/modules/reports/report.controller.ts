import { Request, Response, NextFunction } from 'express';
import { reportService } from './report.service.js';
import { sendSuccess } from '../../shared/utils/response.js';

export const reportController = {
  dashboard: async (_req: Request, res: Response, next: NextFunction) => {
    try { sendSuccess(res, await reportService.getDashboard()); } catch (e) { next(e); }
  },
  dailyDelivery: async (req: Request, res: Response, next: NextFunction) => {
    try { sendSuccess(res, await reportService.getDailyDeliveryReport(req.query.date as string || new Date().toISOString().split('T')[0])); } catch (e) { next(e); }
  },
  monthlyRevenue: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const now = new Date();
      sendSuccess(res, await reportService.getMonthlyRevenue(parseInt(req.query.month as string) || now.getMonth() + 1, parseInt(req.query.year as string) || now.getFullYear()));
    } catch (e) { next(e); }
  },
  monthlyExpenses: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const now = new Date();
      sendSuccess(res, await reportService.getMonthlyExpenses(parseInt(req.query.month as string) || now.getMonth() + 1, parseInt(req.query.year as string) || now.getFullYear()));
    } catch (e) { next(e); }
  },
  profit: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const now = new Date();
      sendSuccess(res, await reportService.getProfitReport(parseInt(req.query.month as string) || now.getMonth() + 1, parseInt(req.query.year as string) || now.getFullYear()));
    } catch (e) { next(e); }
  },
  customerOutstanding: async (_req: Request, res: Response, next: NextFunction) => {
    try { sendSuccess(res, await reportService.getCustomerOutstanding()); } catch (e) { next(e); }
  },
  vendorOutstanding: async (_req: Request, res: Response, next: NextFunction) => {
    try { sendSuccess(res, await reportService.getVendorOutstanding()); } catch (e) { next(e); }
  },
};
