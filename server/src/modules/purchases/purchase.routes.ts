import { Router } from 'express';
import { purchaseController } from './purchase.controller.js';
import { validateBody, validateQuery } from '../../shared/middleware/validate.js';
import { createPurchaseSchema, createReturnSchema, querySchema } from './purchase.validator.js';
import { authenticate, ownerOrAdmin } from '../../shared/middleware/auth.js';

const router = Router();
router.use(authenticate, ownerOrAdmin);

router.get('/', validateQuery(querySchema), purchaseController.list);
router.post('/', validateBody(createPurchaseSchema), purchaseController.create);
router.post('/returns', validateBody(createReturnSchema), purchaseController.createReturn);

export default router;
