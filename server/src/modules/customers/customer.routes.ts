import { Router } from 'express';
import { customerController } from './customer.controller.js';
import { validateBody, validateQuery, validateParams } from '../../shared/middleware/validate.js';
import {
  createCustomerSchema,
  updateCustomerSchema,
  customerQuerySchema,
  idParamSchema,
} from './customer.validator.js';
import { authenticate, ownerOrAdmin, customerOnly } from '../../shared/middleware/auth.js';
import { auditLog } from '../../shared/middleware/auditLog.js';

const router = Router();

router.use(authenticate);

router.patch('/me/pause', customerOnly, customerController.pauseMe.bind(customerController));
router.patch('/me/resume', customerOnly, customerController.resumeMe.bind(customerController));
router.get('/', ownerOrAdmin, validateQuery(customerQuerySchema), customerController.list.bind(customerController));
router.get('/export', ownerOrAdmin, customerController.export.bind(customerController));
router.get('/:id', ownerOrAdmin, validateParams(idParamSchema), customerController.getById.bind(customerController));
router.post('/', ownerOrAdmin, validateBody(createCustomerSchema), auditLog('CREATE', 'Customer'), customerController.create.bind(customerController));
router.put('/:id', ownerOrAdmin, validateParams(idParamSchema), validateBody(updateCustomerSchema), auditLog('UPDATE', 'Customer'), customerController.update.bind(customerController));
router.patch('/:id/suspend', ownerOrAdmin, validateParams(idParamSchema), customerController.suspend.bind(customerController));
router.patch('/:id/pause', ownerOrAdmin, validateParams(idParamSchema), customerController.pause.bind(customerController));
router.patch('/:id/resume', ownerOrAdmin, validateParams(idParamSchema), customerController.resume.bind(customerController));
router.delete('/:id', ownerOrAdmin, validateParams(idParamSchema), auditLog('DELETE', 'Customer'), customerController.remove.bind(customerController));

export default router;
