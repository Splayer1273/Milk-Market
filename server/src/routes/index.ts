import { Router } from 'express';
import authRoutes from '../modules/auth/auth.routes.js';
import customerRoutes from '../modules/customers/customer.routes.js';
import workerRoutes from '../modules/workers/worker.routes.js';
import vendorRoutes from '../modules/vendors/vendor.routes.js';
import productRoutes from '../modules/products/product.routes.js';
import purchaseRoutes from '../modules/purchases/purchase.routes.js';
import deliveryRoutes from '../modules/deliveries/delivery.routes.js';
import billingRoutes from '../modules/billing/billing.routes.js';
import paymentRoutes from '../modules/payments/payment.routes.js';
import reportRoutes from '../modules/reports/report.routes.js';
import expenseRoutes from '../modules/expenses/expense.routes.js';
import dashboardRoutes from '../modules/dashboard/dashboard.routes.js';
import deliveryRouteRoutes from '../modules/delivery-routes/delivery-route.routes.js';

const router = Router();

router.use('/auth', authRoutes);
router.use('/customers', customerRoutes);
router.use('/workers', workerRoutes);
router.use('/vendors', vendorRoutes);
router.use('/products', productRoutes);
router.use('/purchases', purchaseRoutes);
router.use('/deliveries', deliveryRoutes);
router.use('/billing', billingRoutes);
router.use('/payments', paymentRoutes);
router.use('/reports', reportRoutes);
router.use('/expenses', expenseRoutes);
router.use('/dashboard', dashboardRoutes);
router.use('/routes', deliveryRouteRoutes);

export default router;
