import { Router } from 'express';
import { requireAuth } from '../../middlewares/auth.middleware.js';
import { validate } from '../../middlewares/validate.middleware.js';
import { idParamsSchema } from '../../utils/validation.js';
import { create, getOne, list, remove, update } from './personal-care.controller.js';
import { createPersonalCareSchema, updatePersonalCareSchema } from './personal-care.validation.js';

export const personalCareRouter = Router();

personalCareRouter.use(requireAuth);

personalCareRouter.get('/', list);
personalCareRouter.post('/', validate({ body: createPersonalCareSchema }), create);
personalCareRouter.get('/:id', validate({ params: idParamsSchema }), getOne);
personalCareRouter.patch('/:id', validate({ params: idParamsSchema, body: updatePersonalCareSchema }), update);
personalCareRouter.delete('/:id', validate({ params: idParamsSchema }), remove);
