import { Router } from 'express';
import { requireAuth } from '../../middlewares/auth.middleware.js';
import { validate } from '../../middlewares/validate.middleware.js';
import { idParamsSchema } from '../../utils/validation.js';
import { create, getOne, list, remove, update } from './food.controller.js';
import { createFoodItemSchema, updateFoodItemSchema } from './food.validation.js';

export const foodRouter = Router();

foodRouter.use(requireAuth);

foodRouter.get('/', list);
foodRouter.post('/', validate({ body: createFoodItemSchema }), create);
foodRouter.get('/:id', validate({ params: idParamsSchema }), getOne);
foodRouter.patch('/:id', validate({ params: idParamsSchema, body: updateFoodItemSchema }), update);
foodRouter.delete('/:id', validate({ params: idParamsSchema }), remove);
