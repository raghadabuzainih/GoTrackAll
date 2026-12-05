import type { Request, Response } from 'express';
import { getAuthUser } from '../../middlewares/auth.middleware.js';
import { createDebt, deleteDebt, getDebt, listDebts, setDebtPaid, updateDebt } from './debts.service.js';
import type { CreateDebtInput, ListDebtsQuery, UpdateDebtInput } from './debts.validation.js';

// GET /api/debts?status=paid|not_paid&direction=i_owe|owed_to_me
export async function list(req: Request, res: Response): Promise<void> {
  const user = getAuthUser(req);
  res.json({ data: await listDebts(user.id, req.query as ListDebtsQuery) });
}

// GET /api/debts/:id
export async function getOne(req: Request, res: Response): Promise<void> {
  const user = getAuthUser(req);
  res.json({ data: await getDebt(user.id, req.params.id as string) });
}

// POST /api/debts
export async function create(req: Request, res: Response): Promise<void> {
  const user = getAuthUser(req);
  const debt = await createDebt(user.id, req.body as CreateDebtInput);
  res.status(201).json({ data: debt });
}

// PATCH /api/debts/:id
export async function update(req: Request, res: Response): Promise<void> {
  const user = getAuthUser(req);
  const debt = await updateDebt(user.id, req.params.id as string, req.body as UpdateDebtInput);
  res.json({ data: debt });
}

// PATCH /api/debts/:id/pay
export async function pay(req: Request, res: Response): Promise<void> {
  const user = getAuthUser(req);
  res.json({ data: await setDebtPaid(user.id, req.params.id as string, true) });
}

// PATCH /api/debts/:id/unpay
export async function unpay(req: Request, res: Response): Promise<void> {
  const user = getAuthUser(req);
  res.json({ data: await setDebtPaid(user.id, req.params.id as string, false) });
}

// DELETE /api/debts/:id
export async function remove(req: Request, res: Response): Promise<void> {
  const user = getAuthUser(req);
  await deleteDebt(user.id, req.params.id as string);
  res.json({ data: { message: 'Debt deleted' } });
}
