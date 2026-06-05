import { Request, Response, NextFunction } from 'express';
import { purchaseService } from './purchase.service.js';
import { sendSuccess, sendCreated } from '../../shared/utils/response.js';

export const purchaseController = {
  list: async (req: Request, res: Response, next: NextFunction) => {
    try { const r = await purchaseService.findAll(req.query as never); sendSuccess(res, r.data, 'Purchases fetched', 200, r.pagination); } catch (e) { next(e); }
  },
  create: async (req: Request, res: Response, next: NextFunction) => {
    try { sendCreated(res, await purchaseService.create(req.body, req.user?.userId), 'Purchase recorded'); } catch (e) { next(e); }
  },
  createReturn: async (req: Request, res: Response, next: NextFunction) => {
    try { sendCreated(res, await purchaseService.createReturn(req.body, req.user?.userId), 'Return recorded'); } catch (e) { next(e); }
  },
};
