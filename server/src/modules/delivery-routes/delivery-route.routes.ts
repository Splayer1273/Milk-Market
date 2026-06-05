import { Router } from 'express';
import { deliveryRouteController } from './delivery-route.controller.js';
import { validateBody, validateParams } from '../../shared/middleware/validate.js';
import { createRouteSchema, updateRouteSchema, idParamSchema } from './delivery-route.validator.js';
import { authenticate, ownerOrAdmin } from '../../shared/middleware/auth.js';

const router = Router();
router.use(authenticate);

router.get('/', deliveryRouteController.list);
router.get('/:id', validateParams(idParamSchema), deliveryRouteController.getById);
router.post('/', ownerOrAdmin, validateBody(createRouteSchema), deliveryRouteController.create);
router.patch('/:id', ownerOrAdmin, validateParams(idParamSchema), validateBody(updateRouteSchema), deliveryRouteController.update);
router.delete('/:id', ownerOrAdmin, validateParams(idParamSchema), deliveryRouteController.remove);

export default router;
