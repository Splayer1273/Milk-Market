import { Request, Response, NextFunction } from 'express';
import { expenseService } from './expense.service.js';
import { sendSuccess, sendCreated } from '../../shared/utils/response.js';
import { getId } from '../../shared/utils/params.js';

export const expenseController = {
  list: async (req: Request, res: Response, next: NextFunction) => {
    try { const r = await expenseService.findAll(req.query as never); sendSuccess(res, r.data, 'Expenses fetched', 200, r.pagination); } catch (e) { next(e); }
  },
  getById: async (req: Request, res: Response, next: NextFunction) => {
    try { sendSuccess(res, await expenseService.findById(getId(req))); } catch (e) { next(e); }
  },
  create: async (req: Request, res: Response, next: NextFunction) => {
    try { sendCreated(res, await expenseService.create(req.body, req.user?.userId), 'Expense created'); } catch (e) { next(e); }
  },
  update: async (req: Request, res: Response, next: NextFunction) => {
    try { sendSuccess(res, await expenseService.update(getId(req), req.body, req.user?.userId), 'Expense updated'); } catch (e) { next(e); }
  },
  remove: async (req: Request, res: Response, next: NextFunction) => {
    try { await expenseService.softDelete(getId(req), req.user?.userId); sendSuccess(res, null, 'Expense deleted'); } catch (e) { next(e); }
  },
};
