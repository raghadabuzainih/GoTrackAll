import { Router } from 'express';
import { requireAuth } from '../../middlewares/auth.middleware.js';
import { validate } from '../../middlewares/validate.middleware.js';
import { idParamsSchema } from '../../utils/validation.js';
import { create, getOne, list, remove, update } from './medicines.controller.js';
import { createMedicineSchema, updateMedicineSchema } from './medicines.validation.js';

export const medicinesRouter = Router();

medicinesRouter.use(requireAuth);

medicinesRouter.get('/', list);
medicinesRouter.post('/', validate({ body: createMedicineSchema }), create);
medicinesRouter.get('/:id', validate({ params: idParamsSchema }), getOne);
medicinesRouter.patch('/:id', validate({ params: idParamsSchema, body: updateMedicineSchema }), update);
medicinesRouter.delete('/:id', validate({ params: idParamsSchema }), remove);
