import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { v4 as uuidv4 } from 'uuid';
import prisma from '../../config/database.js';
import { env } from '../../config/env.js';
import { AppError, ConflictError, UnauthorizedError } from '../../shared/utils/errors.js';
import type { LoginInput, RegisterInput } from './auth.validator.js';
import { Role } from '@prisma/client';
import { smsService } from '../../notifications/sms/sms.service.js';

const SALT_ROUNDS = 12;

function parseExpiry(expiry: string): number {
  const match = expiry.match(/^(\d+)([smhd])$/);
  if (!match) return 7 * 24 * 60 * 60;
  const val = parseInt(match[1], 10);
  const unit = match[2];
  const multipliers: Record<string, number> = { s: 1, m: 60, h: 3600, d: 86400 };
  return val * (multipliers[unit] || 86400);
}

function generateTokens(userId: string, role: Role) {
  const accessToken = jwt.sign({ userId, role }, env.jwt.accessSecret, {
    expiresIn: env.jwt.accessExpiry as jwt.SignOptions['expiresIn'],
  });
  return { accessToken };
}

async function createRefreshToken(userId: string): Promise<string> {
  const token = uuidv4();
  const expiresAt = new Date(Date.now() + parseExpiry(env.jwt.refreshExpiry) * 1000);
  await prisma.refreshToken.create({ data: { token, userId, expiresAt } });
  return token;
}

export class AuthService {
  async register(input: RegisterInput) {
    const existing = await prisma.user.findFirst({
      where: { mobile: input.mobile, deletedAt: null },
    });
    if (existing) throw new ConflictError('Mobile number already registered');

    const passwordHash = await bcrypt.hash(input.password, SALT_ROUNDS);
    const user = await prisma.user.create({
      data: {
        name: input.name,
        mobile: input.mobile,
        email: input.email,
        passwordHash,
        role: (input.role as Role) || Role.CUSTOMER,
      },
      select: { id: true, name: true, mobile: true, email: true, role: true, darkMode: true },
    });

    const { accessToken } = generateTokens(user.id, user.role);
    const refreshToken = await createRefreshToken(user.id);
    return { user, accessToken, refreshToken };
  }

  async login(input: LoginInput) {
    const user = await prisma.user.findFirst({
      where: { mobile: input.mobile, deletedAt: null },
    });
    if (!user || !user.isActive) throw new UnauthorizedError('Invalid credentials');

    const valid = await bcrypt.compare(input.password, user.passwordHash);
    if (!valid) throw new UnauthorizedError('Invalid credentials');

    const { accessToken } = generateTokens(user.id, user.role);
    const refreshToken = await createRefreshToken(user.id);

    return {
      user: {
        id: user.id,
        name: user.name,
        mobile: user.mobile,
        email: user.email,
        role: user.role,
        darkMode: user.darkMode,
      },
      accessToken,
      refreshToken,
    };
  }

  async refresh(refreshToken: string) {
    const record = await prisma.refreshToken.findFirst({
      where: { token: refreshToken, revoked: false, expiresAt: { gt: new Date() } },
      include: { user: true },
    });
    if (!record || !record.user.isActive) throw new UnauthorizedError('Invalid refresh token');

    await prisma.refreshToken.update({ where: { id: record.id }, data: { revoked: true } });

    const { accessToken } = generateTokens(record.user.id, record.user.role);
    const newRefreshToken = await createRefreshToken(record.user.id);
    return { accessToken, refreshToken: newRefreshToken };
  }

  async logout(refreshToken: string) {
    await prisma.refreshToken.updateMany({
      where: { token: refreshToken },
      data: { revoked: true },
    });
  }

  async forgotPassword(mobile: string) {
    const user = await prisma.user.findFirst({ where: { mobile, deletedAt: null } });
    if (!user) throw new AppError('If account exists, OTP will be sent', 200);

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

    await prisma.otpRecord.create({
      data: { userId: user.id, mobile, otp, purpose: 'PASSWORD_RESET', expiresAt },
    });

    try {
      await smsService.sendSms(mobile, `Your MilkFlow password reset OTP is ${otp}. Valid for 10 minutes.`);
    } catch {
      /* OTP stored; SMS may fail in dev */
    }
    return { message: 'OTP sent', ...(env.nodeEnv === 'development' ? { otp } : {}) };
  }

  async resetPassword(mobile: string, otp: string, newPassword: string) {
    const record = await prisma.otpRecord.findFirst({
      where: {
        mobile,
        otp,
        purpose: 'PASSWORD_RESET',
        verified: false,
        expiresAt: { gt: new Date() },
      },
    });
    if (!record) throw new AppError('Invalid or expired OTP');

    const passwordHash = await bcrypt.hash(newPassword, SALT_ROUNDS);
    await prisma.$transaction([
      prisma.user.update({ where: { mobile }, data: { passwordHash } }),
      prisma.otpRecord.update({ where: { id: record.id }, data: { verified: true } }),
    ]);
  }

  async getProfile(userId: string) {
    const user = await prisma.user.findFirst({
      where: { id: userId, deletedAt: null },
      select: {
        id: true,
        name: true,
        mobile: true,
        email: true,
        role: true,
        darkMode: true,
        createdAt: true,
        customer: { select: { id: true, status: true, address: true } },
        worker: { select: { id: true, salary: true, routeId: true } },
      },
    });
    if (!user) throw new UnauthorizedError();
    return user;
  }

  async updatePreferences(userId: string, data: { darkMode?: boolean }) {
    return prisma.user.update({
      where: { id: userId },
      data,
      select: { id: true, darkMode: true },
    });
  }
}

export const authService = new AuthService();
