import { Queue } from 'bullmq';
import { env } from '../../config/env.js';

const redisConnection = { url: env.redisUrl, maxRetriesPerRequest: null as null };

export const BILLING_QUEUE_NAME = 'billing';

export interface MonthlyBillingJobData {
  month?: number;
  year?: number;
  customerId?: string;
  requestedBy?: string;
}

export const billingQueue = new Queue<MonthlyBillingJobData>(BILLING_QUEUE_NAME, {
  connection: redisConnection,
  defaultJobOptions: {
    attempts: 3,
    backoff: { type: 'exponential', delay: 5000 },
    removeOnComplete: 100,
    removeOnFail: 50,
  },
});

export async function scheduleMonthlyBilling() {
  await billingQueue.add(
    'generate-monthly-bills',
    {},
    {
      repeat: { pattern: '0 0 1 * *' },
      jobId: 'monthly-billing',
    }
  );
}
