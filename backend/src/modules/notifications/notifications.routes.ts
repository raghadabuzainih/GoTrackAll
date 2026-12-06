import { Router } from 'express';
import { requireAuth } from '../../middlewares/auth.middleware.js';
import { validate } from '../../middlewares/validate.middleware.js';
import { idParamsSchema } from '../../utils/validation.js';
import { list, markAllAsRead, markAsRead, unreadCount } from './notifications.controller.js';
import { listNotificationsQuerySchema } from './notifications.validation.js';

export const notificationsRouter = Router();

notificationsRouter.use(requireAuth);

notificationsRouter.get('/', validate({ query: listNotificationsQuerySchema }), list);
notificationsRouter.get('/unread-count', unreadCount);
notificationsRouter.patch('/read-all', markAllAsRead);
notificationsRouter.patch('/:id/read', validate({ params: idParamsSchema }), markAsRead);
