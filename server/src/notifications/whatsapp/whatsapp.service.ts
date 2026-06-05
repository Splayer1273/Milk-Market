import { env } from '../../config/env.js';
import { logger } from '../../config/logger.js';
import prisma from '../../config/database.js';
import { NotificationChannel, NotificationStatus } from '@prisma/client';

export class WhatsAppService {
  private baseUrl = 'https://graph.facebook.com/v19.0';

  async sendMessage(mobile: string, message: string, userId?: string) {
    const notification = await prisma.notification.create({
      data: { mobile, channel: NotificationChannel.WHATSAPP, type: 'MESSAGE', message, userId, status: NotificationStatus.PENDING },
    });

    if (!env.whatsapp.apiToken || !env.whatsapp.phoneNumberId) {
      logger.info(`[WhatsApp Stub] To: ${mobile} | ${message}`);
      await prisma.notification.update({ where: { id: notification.id }, data: { status: NotificationStatus.SENT, sentAt: new Date() } });
      return { success: true, stub: true };
    }

    try {
      const response = await fetch(`${this.baseUrl}/${env.whatsapp.phoneNumberId}/messages`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${env.whatsapp.apiToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          messaging_product: 'whatsapp',
          to: mobile.replace(/^\+/, ''),
          type: 'text',
          text: { body: message },
        }),
      });

      if (!response.ok) throw new Error(await response.text());
      await prisma.notification.update({ where: { id: notification.id }, data: { status: NotificationStatus.SENT, sentAt: new Date() } });
      return { success: true };
    } catch (error) {
      logger.error('WhatsApp send failed', error);
      await prisma.notification.update({ where: { id: notification.id }, data: { status: NotificationStatus.FAILED } });
      throw error;
    }
  }

  async sendDocument(mobile: string, buffer: Buffer, filename: string, caption: string) {
    logger.info(`[WhatsApp Stub] Document to: ${mobile} | ${filename} | ${caption}`);
    if (!env.whatsapp.apiToken) return { success: true, stub: true };
    // Production: upload to S3, send document URL via WhatsApp Cloud API
    return this.sendMessage(mobile, `${caption}\nDocument: ${filename}`);
  }

  async sendBillReminder(mobile: string, customerName: string, amount: number, dueDate: string) {
    return this.sendMessage(mobile, `Hi ${customerName}, your milk bill of ₹${amount} is due on ${dueDate}. Please pay to avoid service interruption.`);
  }
}

export const whatsappService = new WhatsAppService();
