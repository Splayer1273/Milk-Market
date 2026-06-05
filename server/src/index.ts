import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import cookieParser from 'cookie-parser';
import { env } from './config/env.js';
import { logger } from './config/logger.js';
import apiRoutes from './routes/index.js';
import { paymentController } from './modules/payments/payment.controller.js';
import { errorHandler, notFoundHandler } from './shared/middleware/errorHandler.js';
import { requestLogger } from './shared/middleware/requestLogger.js';
import { globalRateLimiter } from './shared/middleware/rateLimiter.js';
import { startBillingWorker } from './jobs/workers/billing.worker.js';
import { scheduleMonthlyBilling } from './jobs/queues/billing.queue.js';

const app = express();

app.use(helmet());
app.use(cors({ origin: env.corsOrigin, credentials: true }));
app.use(compression());
app.use(cookieParser());
app.use(requestLogger);
app.use(globalRateLimiter);

app.post(
  '/api/v1/payments/webhook',
  express.raw({ type: 'application/json' }),
  (req, _res, next) => {
    req.body = req.body?.toString?.() ?? req.body;
    next();
  },
  paymentController.webhook.bind(paymentController)
);

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

app.get('/health', (_req, res) => {
  res.json({ success: true, message: 'OK', timestamp: new Date().toISOString() });
});

app.use('/api/v1', apiRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

const port = env.port;

if (process.env.NODE_ENV !== 'test') {
  app.listen(port, async () => {
    logger.info(`Server running on port ${port} (${env.nodeEnv})`);
    if (env.redisUrl && process.env.ENABLE_BILLING_WORKER !== 'false') {
      try {
        startBillingWorker();
        await scheduleMonthlyBilling();
        logger.info('Billing worker and scheduler started');
      } catch (err) {
        logger.warn('Billing worker not started (Redis unavailable)', err);
      }
    }
  });
}

export default app;
