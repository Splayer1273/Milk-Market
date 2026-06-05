import { Request, Response, NextFunction } from 'express';
import prisma from '../../config/database.js';

export function auditLog(action: string, entity: string) {
  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const originalJson = res.json.bind(res);
    res.json = function (body: unknown) {
      if (res.statusCode >= 200 && res.statusCode < 300 && req.user) {
        const paramId = req.params.id;
        const entityId = (body as { data?: { id?: string } })?.data?.id || (Array.isArray(paramId) ? paramId[0] : paramId);
        prisma.auditLog
          .create({
            data: {
              userId: req.user.userId,
              action,
              entity,
              entityId,
              ipAddress: req.ip,
              userAgent: req.headers['user-agent'],
            },
          })
          .catch(() => {});
      }
      return originalJson(body);
    };
    next();
  };
}
