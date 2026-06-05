import { Router } from 'express';
import { dashboardController } from './dashboard.controller.js';
import { authenticate, workerOnly, customerOnly } from '../../shared/middleware/auth.js';

const router = Router();
router.use(authenticate);

router.get('/worker', workerOnly, dashboardController.worker);
router.get('/customer', customerOnly, dashboardController.customer);

export default router;
