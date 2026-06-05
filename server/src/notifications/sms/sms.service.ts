import { env } from '../../config/env.js';
import { logger } from '../../config/logger.js';
import prisma from '../../config/database.js';
import { NotificationChannel, NotificationStatus } from '@prisma/client';

export class SmsService {
  async sendSms(mobile: string, message: string, userId?: string) {
    const notification = await prisma.notification.create({
      data: { mobile, channel: NotificationChannel.SMS, type: 'SMS', message, userId, status: NotificationStatus.PENDING },
    });

    if (!env.twilio.accountSid || !env.twilio.authToken) {
      logger.info(`[SMS Stub] To: ${mobile} | ${message}`);
      await prisma.notification.update({ where: { id: notification.id }, data: { status: NotificationStatus.SENT, sentAt: new Date() } });
      return { success: true, stub: true };
    }

    try {
      const twilio = await import('twilio');
      const client = twilio.default(env.twilio.accountSid, env.twilio.authToken);
      await client.messages.create({
        body: message,
        from: env.twilio.phoneNumber,
        to: mobile.startsWith('+') ? mobile : `+91${mobile}`,
      });
      await prisma.notification.update({ where: { id: notification.id }, data: { status: NotificationStatus.SENT, sentAt: new Date() } });
      return { success: true };
    } catch (error) {
      logger.error('SMS send failed', error);
      await prisma.notification.update({ where: { id: notification.id }, data: { status: NotificationStatus.FAILED } });
      throw error;
    }
  }
}

export const smsService = new SmsService();
