import { Request, Response, NextFunction } from 'express';
import { vendorService } from './vendor.service.js';
import { sendSuccess, sendCreated } from '../../shared/utils/response.js';
import { getId } from '../../shared/utils/params.js';

export const vendorController = {
  list: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const r = await vendorService.findAll(req.query as never);
      sendSuccess(res, r.data, 'Vendors fetched', 200, r.pagination);
    } catch (e) { next(e); }
  },
  getById: async (req: Request, res: Response, next: NextFunction) => {
    try { sendSuccess(res, await vendorService.findById(getId(req))); } catch (e) { next(e); }
  },
  create: async (req: Request, res: Response, next: NextFunction) => {
    try { sendCreated(res, await vendorService.create(req.body, req.user?.userId), 'Vendor created'); } catch (e) { next(e); }
  },
  update: async (req: Request, res: Response, next: NextFunction) => {
    try { sendSuccess(res, await vendorService.update(getId(req), req.body, req.user?.userId), 'Vendor updated'); } catch (e) { next(e); }
  },
  payment: async (req: Request, res: Response, next: NextFunction) => {
    try {
      sendCreated(res, await vendorService.recordPayment(getId(req), req.body.amount, req.body.notes, req.user?.userId), 'Payment recorded');
    } catch (e) { next(e); }
  },
  remove: async (req: Request, res: Response, next: NextFunction) => {
    try { await vendorService.softDelete(getId(req), req.user?.userId); sendSuccess(res, null, 'Vendor deleted'); } catch (e) { next(e); }
  },
};
