import { Request, Response, NextFunction } from 'express';
import { productService } from './product.service.js';
import { sendSuccess, sendCreated } from '../../shared/utils/response.js';
import { getId } from '../../shared/utils/params.js';

export const productController = {
  list: async (req: Request, res: Response, next: NextFunction) => {
    try { const r = await productService.findAll(req.query as never); sendSuccess(res, r.data, 'Products fetched', 200, r.pagination); } catch (e) { next(e); }
  },
  getById: async (req: Request, res: Response, next: NextFunction) => {
    try { sendSuccess(res, await productService.findById(getId(req))); } catch (e) { next(e); }
  },
  create: async (req: Request, res: Response, next: NextFunction) => {
    try { sendCreated(res, await productService.create(req.body, req.user?.userId), 'Product created'); } catch (e) { next(e); }
  },
  update: async (req: Request, res: Response, next: NextFunction) => {
    try { sendSuccess(res, await productService.update(getId(req), req.body, req.user?.userId), 'Product updated'); } catch (e) { next(e); }
  },
  lowStock: async (_req: Request, res: Response, next: NextFunction) => {
    try { sendSuccess(res, await productService.getLowStock(), 'Low stock products'); } catch (e) { next(e); }
  },
  remove: async (req: Request, res: Response, next: NextFunction) => {
    try { await productService.softDelete(getId(req), req.user?.userId); sendSuccess(res, null, 'Product deleted'); } catch (e) { next(e); }
  },
};
