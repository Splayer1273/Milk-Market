import { Request, Response, NextFunction } from 'express';
import { deliveryService } from './delivery.service.js';
import { sendSuccess, sendCreated } from '../../shared/utils/response.js';
import { getId } from '../../shared/utils/params.js';

export const deliveryController = {
  list: async (req: Request, res: Response, next: NextFunction) => {
    try { const r = await deliveryService.findAll(req.query as never); sendSuccess(res, r.data, 'Deliveries fetched', 200, r.pagination); } catch (e) { next(e); }
  },
  generateSheet: async (req: Request, res: Response, next: NextFunction) => {
    try {
      sendCreated(res, await deliveryService.generateDailySheet(req.body.date, req.body.routeId, req.user?.userId), 'Daily sheet generated');
    } catch (e) { next(e); }
  },
  updateStatus: async (req: Request, res: Response, next: NextFunction) => {
    try {
      sendSuccess(res, await deliveryService.updateStatus(getId(req), req.body.status, req.body.notes, req.body.issueReport, req.user?.userId), 'Delivery updated');
    } catch (e) { next(e); }
  },
  assignWorker: async (req: Request, res: Response, next: NextFunction) => {
    try { sendSuccess(res, await deliveryService.assignWorker(getId(req), req.body.workerId, req.user?.userId), 'Worker assigned'); } catch (e) { next(e); }
  },
  myDeliveries: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const worker = await import('../../config/database.js').then(m => m.default.worker.findFirst({ where: { userId: req.user!.userId } }));
      if (!worker) return sendSuccess(res, [], 'No worker profile');
      sendSuccess(res, await deliveryService.getWorkerDeliveries(worker.id, req.query.date as string));
    } catch (e) { next(e); }
  },
};
