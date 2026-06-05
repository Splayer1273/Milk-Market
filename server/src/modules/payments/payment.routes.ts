import { Router } from 'express';
import { paymentController } from './payment.controller.js';
import { validateBody, validateQuery } from '../../shared/middleware/validate.js';
import { createOrderSchema, verifyPaymentSchema, querySchema } from './payment.validator.js';
import { authenticate, ownerOrAdmin, customerOnly } from '../../shared/middleware/auth.js';

const router = Router();

router.post('/webhook', paymentController.webhook);
router.use(authenticate);
router.get('/my', customerOnly, validateQuery(querySchema), paymentController.myPayments);
router.get('/', ownerOrAdmin, validateQuery(querySchema), paymentController.list);
router.post('/create-order', validateBody(createOrderSchema), paymentController.createOrder);
router.post('/verify', validateBody(verifyPaymentSchema), paymentController.verify);

export default router;
