import { Router } from 'express';
import { deliveryController } from './delivery.controller.js';
import { validateBody, validateParams, validateQuery } from '../../shared/middleware/validate.js';
import { generateSheetSchema, updateDeliverySchema, assignWorkerSchema, idParamSchema, querySchema } from './delivery.validator.js';
import { authenticate, ownerOrAdmin, workerOnly } from '../../shared/middleware/auth.js';

const router = Router();
router.use(authenticate);

router.get('/', validateQuery(querySchema), deliveryController.list);
router.get('/my', workerOnly, deliveryController.myDeliveries);
router.post('/generate', ownerOrAdmin, validateBody(generateSheetSchema), deliveryController.generateSheet);
router.patch('/:id/status', validateParams(idParamSchema), validateBody(updateDeliverySchema), deliveryController.updateStatus);
router.patch('/:id/assign', ownerOrAdmin, validateParams(idParamSchema), validateBody(assignWorkerSchema), deliveryController.assignWorker);

export default router;
