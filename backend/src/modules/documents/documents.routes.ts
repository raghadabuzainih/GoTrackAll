import { Router } from 'express';
import { requireAuth } from '../../middlewares/auth.middleware.js';
import { validate } from '../../middlewares/validate.middleware.js';
import { idParamsSchema } from '../../utils/validation.js';
import { create, getOne, list, remove, update } from './documents.controller.js';
import { createDocumentSchema, updateDocumentSchema } from './documents.validation.js';

export const documentsRouter = Router();

documentsRouter.use(requireAuth);

documentsRouter.get('/', list);
documentsRouter.post('/', validate({ body: createDocumentSchema }), create);
documentsRouter.get('/:id', validate({ params: idParamsSchema }), getOne);
documentsRouter.patch('/:id', validate({ params: idParamsSchema, body: updateDocumentSchema }), update);
documentsRouter.delete('/:id', validate({ params: idParamsSchema }), remove);
