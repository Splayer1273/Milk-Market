import { Router } from 'express';
import { reportController } from './report.controller.js';
import { authenticate, ownerOrAdmin } from '../../shared/middleware/auth.js';

const router = Router();
router.use(authenticate, ownerOrAdmin);

router.get('/dashboard', reportController.dashboard);
router.get('/daily-delivery', reportController.dailyDelivery);
router.get('/monthly-revenue', reportController.monthlyRevenue);
router.get('/monthly-expenses', reportController.monthlyExpenses);
router.get('/profit', reportController.profit);
router.get('/customer-outstanding', reportController.customerOutstanding);
router.get('/vendor-outstanding', reportController.vendorOutstanding);

export default router;
