import { Router } from 'express';
import { requireAuth } from '../../middlewares/auth.middleware.js';
import { validate } from '../../middlewares/validate.middleware.js';
import { idParamsSchema } from '../../utils/validation.js';
import { create, getOne, list, remove, update } from './personal-reminders.controller.js';
import { createReminderSchema, updateReminderSchema } from './personal-reminders.validation.js';

export const remindersRouter = Router();

remindersRouter.use(requireAuth);

remindersRouter.get('/', list);
remindersRouter.post('/', validate({ body: createReminderSchema }), create);
remindersRouter.get('/:id', validate({ params: idParamsSchema }), getOne);
remindersRouter.patch('/:id', validate({ params: idParamsSchema, body: updateReminderSchema }), update);
remindersRouter.delete('/:id', validate({ params: idParamsSchema }), remove);
