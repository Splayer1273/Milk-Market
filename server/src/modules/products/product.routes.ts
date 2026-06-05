import { Router } from 'express';
import { productController } from './product.controller.js';
import { validateBody, validateParams, validateQuery } from '../../shared/middleware/validate.js';
import { createProductSchema, updateProductSchema, idParamSchema, querySchema } from './product.validator.js';
import { authenticate, ownerOrAdmin } from '../../shared/middleware/auth.js';

const router = Router();
router.use(authenticate, ownerOrAdmin);

router.get('/', validateQuery(querySchema), productController.list);
router.get('/low-stock', productController.lowStock);
router.get('/:id', validateParams(idParamSchema), productController.getById);
router.post('/', validateBody(createProductSchema), productController.create);
router.put('/:id', validateParams(idParamSchema), validateBody(updateProductSchema), productController.update);
router.delete('/:id', validateParams(idParamSchema), productController.remove);

export default router;
