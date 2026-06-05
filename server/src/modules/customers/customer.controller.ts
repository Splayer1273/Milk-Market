import { Request, Response, NextFunction } from 'express';
import { customerService } from './customer.service.js';
import { sendSuccess, sendCreated } from '../../shared/utils/response.js';
import { getId } from '../../shared/utils/params.js';

export class CustomerController {
  async list(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await customerService.findAll(req.query as never);
      sendSuccess(res, result.data, 'Customers fetched', 200, result.pagination);
    } catch (err) {
      next(err);
    }
  }

  async getById(req: Request, res: Response, next: NextFunction) {
    try {
      const customer = await customerService.findById(getId(req));
      sendSuccess(res, customer);
    } catch (err) {
      next(err);
    }
  }

  async create(req: Request, res: Response, next: NextFunction) {
    try {
      const customer = await customerService.create(req.body, req.user?.userId);
      sendCreated(res, customer, 'Customer created');
    } catch (err) {
      next(err);
    }
  }

  async update(req: Request, res: Response, next: NextFunction) {
    try {
      const customer = await customerService.update(getId(req), req.body, req.user?.userId);
      sendSuccess(res, customer, 'Customer updated');
    } catch (err) {
      next(err);
    }
  }

  async suspend(req: Request, res: Response, next: NextFunction) {
    try {
      const customer = await customerService.suspend(getId(req), req.user?.userId);
      sendSuccess(res, customer, 'Customer suspended');
    } catch (err) {
      next(err);
    }
  }

  async pause(req: Request, res: Response, next: NextFunction) {
    try {
      const customer = await customerService.pause(getId(req), req.user?.userId);
      sendSuccess(res, customer, 'Delivery paused');
    } catch (err) {
      next(err);
    }
  }

  async resume(req: Request, res: Response, next: NextFunction) {
    try {
      const customer = await customerService.resume(getId(req), req.user?.userId);
      sendSuccess(res, customer, 'Customer resumed');
    } catch (err) {
      next(err);
    }
  }

  async remove(req: Request, res: Response, next: NextFunction) {
    try {
      await customerService.delete(getId(req), req.user?.userId);
      sendSuccess(res, null, 'Customer deleted');
    } catch (err) {
      next(err);
    }
  }

  async pauseMe(req: Request, res: Response, next: NextFunction) {
    try {
      const customer = await customerService.findByUserId(req.user!.userId);
      const result = await customerService.pause(customer.id, req.user?.userId);
      sendSuccess(res, result, 'Delivery paused');
    } catch (err) {
      next(err);
    }
  }

  async resumeMe(req: Request, res: Response, next: NextFunction) {
    try {
      const customer = await customerService.findByUserId(req.user!.userId);
      const result = await customerService.resume(customer.id, req.user?.userId);
      sendSuccess(res, result, 'Delivery resumed');
    } catch (err) {
      next(err);
    }
  }

  async export(req: Request, res: Response, next: NextFunction) {
    try {
      const data = await customerService.export();
      sendSuccess(res, data, 'Export ready');
    } catch (err) {
      next(err);
    }
  }
}

export const customerController = new CustomerController();
