import { Router } from 'express';
import { expenseController } from './expense.controller.js';
import { validateBody, validateParams, validateQuery } from '../../shared/middleware/validate.js';
import { createExpenseSchema, updateExpenseSchema, idParamSchema, querySchema } from './expense.validator.js';
import { authenticate, ownerOrAdmin } from '../../shared/middleware/auth.js';

const router = Router();
router.use(authenticate, ownerOrAdmin);

router.get('/', validateQuery(querySchema), expenseController.list);
router.get('/:id', validateParams(idParamSchema), expenseController.getById);
router.post('/', validateBody(createExpenseSchema), expenseController.create);
router.put('/:id', validateParams(idParamSchema), validateBody(updateExpenseSchema), expenseController.update);
router.delete('/:id', validateParams(idParamSchema), expenseController.remove);

export default router;
