import { Router } from 'express';
import { workerController } from './worker.controller.js';
import { validateBody, validateParams, validateQuery } from '../../shared/middleware/validate.js';
import { createWorkerSchema, updateWorkerSchema, assignRouteSchema, attendanceSchema, salarySchema, idParamSchema, querySchema } from './worker.validator.js';
import { authenticate, ownerOrAdmin, workerOnly } from '../../shared/middleware/auth.js';

const router = Router();
router.use(authenticate);

router.get('/', ownerOrAdmin, validateQuery(querySchema), workerController.list);
router.get('/:id', ownerOrAdmin, validateParams(idParamSchema), workerController.getById);
router.post('/', ownerOrAdmin, validateBody(createWorkerSchema), workerController.create);
router.put('/:id', ownerOrAdmin, validateParams(idParamSchema), validateBody(updateWorkerSchema), workerController.update);
router.patch('/:id/route', ownerOrAdmin, validateParams(idParamSchema), validateBody(assignRouteSchema), workerController.assignRoute);
router.post('/:id/attendance', ownerOrAdmin, validateParams(idParamSchema), validateBody(attendanceSchema), workerController.attendance);
router.post('/:id/salary', ownerOrAdmin, validateParams(idParamSchema), validateBody(salarySchema), workerController.salary);
router.delete('/:id', ownerOrAdmin, validateParams(idParamSchema), workerController.remove);

export default router;
