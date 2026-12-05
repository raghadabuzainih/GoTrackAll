import { Router } from 'express';
import { requireAuth } from '../../middlewares/auth.middleware.js';
import { validate } from '../../middlewares/validate.middleware.js';
import { show } from './dashboard.controller.js';
import { dashboardQuerySchema } from './dashboard.validation.js';

export const dashboardRouter = Router();

dashboardRouter.use(requireAuth);

dashboardRouter.get('/', validate({ query: dashboardQuerySchema }), show);
