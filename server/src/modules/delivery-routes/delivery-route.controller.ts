import { Request, Response, NextFunction } from 'express';
import { deliveryRouteService } from './delivery-route.service.js';
import { sendSuccess, sendCreated } from '../../shared/utils/response.js';
import { getId } from '../../shared/utils/params.js';

export const deliveryRouteController = {
  list: async (_req: Request, res: Response, next: NextFunction) => {
    try {
      sendSuccess(res, await deliveryRouteService.findAll(), 'Routes fetched');
    } catch (e) {
      next(e);
    }
  },
  getById: async (req: Request, res: Response, next: NextFunction) => {
    try {
      sendSuccess(res, await deliveryRouteService.findById(getId(req)));
    } catch (e) {
      next(e);
    }
  },
  create: async (req: Request, res: Response, next: NextFunction) => {
    try {
      sendCreated(res, await deliveryRouteService.create(req.body, req.user?.userId), 'Route created');
    } catch (e) {
      next(e);
    }
  },
  update: async (req: Request, res: Response, next: NextFunction) => {
    try {
      sendSuccess(res, await deliveryRouteService.update(getId(req), req.body, req.user?.userId), 'Route updated');
    } catch (e) {
      next(e);
    }
  },
  remove: async (req: Request, res: Response, next: NextFunction) => {
    try {
      sendSuccess(res, await deliveryRouteService.softDelete(getId(req), req.user?.userId), 'Route deleted');
    } catch (e) {
      next(e);
    }
  },
};
