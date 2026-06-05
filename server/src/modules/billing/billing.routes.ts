import { Router } from 'express';
import { billingController } from './billing.controller.js';
import { validateBody, validateParams, validateQuery } from '../../shared/middleware/validate.js';
import { generateBillSchema, idParamSchema, querySchema } from './billing.validator.js';
import { authenticate, ownerOrAdmin, customerOnly } from '../../shared/middleware/auth.js';

const router = Router();
router.use(authenticate);

router.get('/', validateQuery(querySchema), billingController.list);
router.post('/generate', ownerOrAdmin, validateBody(generateBillSchema), billingController.generate);
router.get('/:id/pdf', validateParams(idParamSchema), billingController.downloadPdf);
router.get('/:id', validateParams(idParamSchema), billingController.getById);
router.post('/:id/send', ownerOrAdmin, validateParams(idParamSchema), billingController.send);

export default router;
