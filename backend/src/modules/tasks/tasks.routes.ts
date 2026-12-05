import { Router } from 'express';
import { requireAuth } from '../../middlewares/auth.middleware.js';
import { validate } from '../../middlewares/validate.middleware.js';
import { idParamsSchema } from '../../utils/validation.js';
import { complete, create, getOne, list, remove, reopen, update } from './tasks.controller.js';
import { createTaskSchema, listTasksQuerySchema, updateTaskSchema } from './tasks.validation.js';

export const tasksRouter = Router();

// Every task route requires a logged-in user
tasksRouter.use(requireAuth);

tasksRouter.get('/', validate({ query: listTasksQuerySchema }), list);
tasksRouter.post('/', validate({ body: createTaskSchema }), create);
tasksRouter.get('/:id', validate({ params: idParamsSchema }), getOne);
tasksRouter.patch('/:id', validate({ params: idParamsSchema, body: updateTaskSchema }), update);
tasksRouter.patch('/:id/complete', validate({ params: idParamsSchema }), complete);
tasksRouter.patch('/:id/reopen', validate({ params: idParamsSchema }), reopen);
tasksRouter.delete('/:id', validate({ params: idParamsSchema }), remove);
