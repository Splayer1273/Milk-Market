import { Worker } from 'bullmq';
import { env } from '../../config/env.js';
import { billingService } from '../../modules/billing/billing.service.js';
import { logger } from '../../config/logger.js';
import { BILLING_QUEUE_NAME } from '../queues/billing.queue.js';

const redisConnection = { url: env.redisUrl, maxRetriesPerRequest: null as null };

export function startBillingWorker() {
  const worker = new Worker(
    BILLING_QUEUE_NAME,
    async (job) => {
      if (job.name === 'generate-monthly-bills') {
        const now = new Date();
        const month = now.getMonth();
        const year = month === 0 ? now.getFullYear() - 1 : now.getFullYear();
        const targetMonth = month === 0 ? 12 : month;
        logger.info(`Generating bills for ${targetMonth}/${year}`);
        const bills = await billingService.generateMonthly(targetMonth, year);
        logger.info(`Generated ${bills.length} bills`);
        return { count: bills.length };
      }
      if (job.data.month && job.data.year) {
        const bills = await billingService.generateMonthly(job.data.month, job.data.year, job.data.requestedBy);
        return { count: bills.length };
      }
    },
    { connection: redisConnection, concurrency: 1 }
  );

  worker.on('failed', (job, err) => logger.error(`Billing job ${job?.id} failed: ${err.message}`));
  logger.info('Billing worker started');
  return worker;
}
