import type { Request, Response } from 'express';
import { getAuthUser } from '../../middlewares/auth.middleware.js';
import {
  createPersonalCare,
  deletePersonalCare,
  getPersonalCare,
  listPersonalCare,
  updatePersonalCare,
} from './personal-care.service.js';
import type { CreatePersonalCareInput, UpdatePersonalCareInput } from './personal-care.validation.js';

// GET /api/personal-care
export async function list(req: Request, res: Response): Promise<void> {
  const user = getAuthUser(req);
  res.json({ data: await listPersonalCare(user.id) });
}

// GET /api/personal-care/:id
export async function getOne(req: Request, res: Response): Promise<void> {
  const user = getAuthUser(req);
  res.json({ data: await getPersonalCare(user.id, req.params.id as string) });
}

// POST /api/personal-care
export async function create(req: Request, res: Response): Promise<void> {
  const user = getAuthUser(req);
  const product = await createPersonalCare(user.id, req.body as CreatePersonalCareInput);
  res.status(201).json({ data: product });
}

// PATCH /api/personal-care/:id
export async function update(req: Request, res: Response): Promise<void> {
  const user = getAuthUser(req);
  const product = await updatePersonalCare(user.id, req.params.id as string, req.body as UpdatePersonalCareInput);
  res.json({ data: product });
}

// DELETE /api/personal-care/:id
export async function remove(req: Request, res: Response): Promise<void> {
  const user = getAuthUser(req);
  await deletePersonalCare(user.id, req.params.id as string);
  res.json({ data: { message: 'Product deleted' } });
}
