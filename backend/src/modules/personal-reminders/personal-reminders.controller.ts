import type { Request, Response } from 'express';
import { getAuthUser } from '../../middlewares/auth.middleware.js';
import {
  createReminder,
  deleteReminder,
  getReminder,
  listReminders,
  updateReminder,
} from './personal-reminders.service.js';
import type { CreateReminderInput, UpdateReminderInput } from './personal-reminders.validation.js';

// GET /api/reminders
export async function list(req: Request, res: Response): Promise<void> {
  const user = getAuthUser(req);
  res.json({ data: await listReminders(user.id) });
}

// GET /api/reminders/:id
export async function getOne(req: Request, res: Response): Promise<void> {
  const user = getAuthUser(req);
  res.json({ data: await getReminder(user.id, req.params.id as string) });
}

// POST /api/reminders
export async function create(req: Request, res: Response): Promise<void> {
  const user = getAuthUser(req);
  const reminder = await createReminder(user.id, req.body as CreateReminderInput);
  res.status(201).json({ data: reminder });
}

// PATCH /api/reminders/:id
export async function update(req: Request, res: Response): Promise<void> {
  const user = getAuthUser(req);
  const reminder = await updateReminder(user.id, req.params.id as string, req.body as UpdateReminderInput);
  res.json({ data: reminder });
}

// DELETE /api/reminders/:id
export async function remove(req: Request, res: Response): Promise<void> {
  const user = getAuthUser(req);
  await deleteReminder(user.id, req.params.id as string);
  res.json({ data: { message: 'Reminder deleted' } });
}
