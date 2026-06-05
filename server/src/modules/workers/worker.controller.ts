import { Request, Response, NextFunction } from 'express';
import { workerService } from './worker.service.js';
import { sendSuccess, sendCreated } from '../../shared/utils/response.js';
import { getId } from '../../shared/utils/params.js';

export class WorkerController {
  list = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const result = await workerService.findAll(req.query as never);
      sendSuccess(res, result.data, 'Workers fetched', 200, result.pagination);
    } catch (e) { next(e); }
  };

  getById = async (req: Request, res: Response, next: NextFunction) => {
    try {
      sendSuccess(res, await workerService.findById(getId(req)));
    } catch (e) { next(e); }
  };

  create = async (req: Request, res: Response, next: NextFunction) => {
    try {
      sendCreated(res, await workerService.create(req.body, req.user?.userId), 'Worker created');
    } catch (e) { next(e); }
  };

  update = async (req: Request, res: Response, next: NextFunction) => {
    try {
      sendSuccess(res, await workerService.update(getId(req), req.body, req.user?.userId), 'Worker updated');
    } catch (e) { next(e); }
  };

  assignRoute = async (req: Request, res: Response, next: NextFunction) => {
    try {
      sendSuccess(res, await workerService.assignRoute(getId(req), req.body.routeId, req.user?.userId), 'Route assigned');
    } catch (e) { next(e); }
  };

  attendance = async (req: Request, res: Response, next: NextFunction) => {
    try {
      sendSuccess(res, await workerService.markAttendance(getId(req), req.body.date, req.body.status, req.body.notes, req.user?.userId), 'Attendance recorded');
    } catch (e) { next(e); }
  };

  salary = async (req: Request, res: Response, next: NextFunction) => {
    try {
      sendSuccess(res, await workerService.generateSalary(getId(req), req.body.month, req.body.year, req.body.deductions, req.body.bonus, req.user?.userId), 'Salary generated');
    } catch (e) { next(e); }
  };

  remove = async (req: Request, res: Response, next: NextFunction) => {
    try {
      await workerService.softDelete(getId(req), req.user?.userId);
      sendSuccess(res, null, 'Worker deleted');
    } catch (e) { next(e); }
  };
}

export const workerController = new WorkerController();
