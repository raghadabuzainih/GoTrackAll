import type { Request, Response } from 'express';
import { getAuthUser } from '../../middlewares/auth.middleware.js';
import { createMedicine, deleteMedicine, getMedicine, listMedicines, updateMedicine } from './medicines.service.js';
import type { CreateMedicineInput, UpdateMedicineInput } from './medicines.validation.js';

// GET /api/medicines
export async function list(req: Request, res: Response): Promise<void> {
  const user = getAuthUser(req);
  res.json({ data: await listMedicines(user.id) });
}

// GET /api/medicines/:id
export async function getOne(req: Request, res: Response): Promise<void> {
  const user = getAuthUser(req);
  res.json({ data: await getMedicine(user.id, req.params.id as string) });
}

// POST /api/medicines
export async function create(req: Request, res: Response): Promise<void> {
  const user = getAuthUser(req);
  const medicine = await createMedicine(user.id, req.body as CreateMedicineInput);
  res.status(201).json({ data: medicine });
}

// PATCH /api/medicines/:id
export async function update(req: Request, res: Response): Promise<void> {
  const user = getAuthUser(req);
  const medicine = await updateMedicine(user.id, req.params.id as string, req.body as UpdateMedicineInput);
  res.json({ data: medicine });
}

// DELETE /api/medicines/:id
export async function remove(req: Request, res: Response): Promise<void> {
  const user = getAuthUser(req);
  await deleteMedicine(user.id, req.params.id as string);
  res.json({ data: { message: 'Medicine deleted' } });
}
