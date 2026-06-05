import { Router } from 'express';
import { vendorController } from './vendor.controller.js';
import { validateBody, validateParams, validateQuery } from '../../shared/middleware/validate.js';
import { createVendorSchema, updateVendorSchema, vendorPaymentSchema, idParamSchema, querySchema } from './vendor.validator.js';
import { authenticate, ownerOrAdmin } from '../../shared/middleware/auth.js';

const router = Router();
router.use(authenticate, ownerOrAdmin);

router.get('/', validateQuery(querySchema), vendorController.list);
router.get('/:id', validateParams(idParamSchema), vendorController.getById);
router.post('/', validateBody(createVendorSchema), vendorController.create);
router.put('/:id', validateParams(idParamSchema), validateBody(updateVendorSchema), vendorController.update);
router.post('/:id/payments', validateParams(idParamSchema), validateBody(vendorPaymentSchema), vendorController.payment);
router.delete('/:id', validateParams(idParamSchema), vendorController.remove);

export default router;
