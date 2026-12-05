import { Router } from 'express';
import { requireAuth } from '../../middlewares/auth.middleware.js';
import { validate } from '../../middlewares/validate.middleware.js';
import { idParamsSchema } from '../../utils/validation.js';
import { create, getOne, list, pay, remove, unpay, update } from './debts.controller.js';
import { createDebtSchema, listDebtsQuerySchema, updateDebtSchema } from './debts.validation.js';

export const debtsRouter = Router();

debtsRouter.use(requireAuth);

debtsRouter.get('/', validate({ query: listDebtsQuerySchema }), list);
debtsRouter.post('/', validate({ body: createDebtSchema }), create);
debtsRouter.get('/:id', validate({ params: idParamsSchema }), getOne);
debtsRouter.patch('/:id', validate({ params: idParamsSchema, body: updateDebtSchema }), update);
debtsRouter.patch('/:id/pay', validate({ params: idParamsSchema }), pay);
debtsRouter.patch('/:id/unpay', validate({ params: idParamsSchema }), unpay);
debtsRouter.delete('/:id', validate({ params: idParamsSchema }), remove);
