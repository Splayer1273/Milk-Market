import { Request, Response, NextFunction } from 'express';
import { dashboardService } from './dashboard.service.js';
import { sendSuccess } from '../../shared/utils/response.js';
import { Role } from '@prisma/client';
import { UnauthorizedError } from '../../shared/utils/errors.js';

export const dashboardController = {
  worker: async (req: Request, res: Response, next: NextFunction) => {
    try {
      if (!req.user) throw new UnauthorizedError();
      const data = await dashboardService.getWorkerDashboard(req.user.userId);
      sendSuccess(res, data, 'Worker dashboard');
    } catch (e) {
      next(e);
    }
  },
  customer: async (req: Request, res: Response, next: NextFunction) => {
    try {
      if (!req.user) throw new UnauthorizedError();
      const data = await dashboardService.getCustomerDashboard(req.user.userId);
      sendSuccess(res, data, 'Customer dashboard');
    } catch (e) {
      next(e);
    }
  },
};
