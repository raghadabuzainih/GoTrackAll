import { Router } from 'express';
import { requireAuth } from '../../middlewares/auth.middleware.js';
import { validate } from '../../middlewares/validate.middleware.js';
import { updateMe } from './users.controller.js';
import { updateProfileSchema } from './users.validation.js';

export const usersRouter = Router();

usersRouter.use(requireAuth);

usersRouter.patch('/me', validate({ body: updateProfileSchema }), updateMe);
