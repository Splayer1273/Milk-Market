import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../../config/env.js';
import { UnauthorizedError } from '../utils/errors.js';
import prisma from '../../config/database.js';
import { Role } from '@prisma/client';

export interface JwtPayload {
  userId: string;
  role: Role;
}

declare global {
  namespace Express {
    interface Request {
      user?: JwtPayload;
    }
  }
}

export async function authenticate(req: Request, _res: Response, next: NextFunction): Promise<void> {
  try {
    const authHeader = req.headers.authorization;
    const token = authHeader?.startsWith('Bearer ') ? authHeader.slice(7) : req.cookies?.accessToken;

    if (!token) {
      throw new UnauthorizedError('Access token required');
    }

    const payload = jwt.verify(token, env.jwt.accessSecret) as JwtPayload;

    const user = await prisma.user.findFirst({
      where: { id: payload.userId, isActive: true, deletedAt: null },
    });

    if (!user) {
      throw new UnauthorizedError('User not found or inactive');
    }

    req.user = { userId: user.id, role: user.role };
    next();
  } catch (err) {
    if (err instanceof UnauthorizedError) {
      next(err);
    } else {
      next(new UnauthorizedError('Invalid or expired token'));
    }
  }
}

export function authorize(...roles: Role[]) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      next(new UnauthorizedError());
      return;
    }
    if (!roles.includes(req.user.role)) {
      next(new UnauthorizedError('Insufficient permissions'));
      return;
    }
    next();
  };
}

export const adminOnly = authorize(Role.ADMIN, Role.OWNER);
export const workerOnly = authorize(Role.WORKER);
export const customerOnly = authorize(Role.CUSTOMER);
export const ownerOrAdmin = authorize(Role.ADMIN, Role.OWNER);
