import type { Request, Response } from 'express';
import { getAuthUser } from '../../middlewares/auth.middleware.js';
import { getDashboard } from './dashboard.service.js';
import type { DashboardQuery } from './dashboard.validation.js';

// GET /api/dashboard?days=30
export async function show(req: Request, res: Response): Promise<void> {
  const user = getAuthUser(req);
  const { days } = req.query as unknown as DashboardQuery;

  res.json({ data: await getDashboard(user.id, user.timezone, days) });
}
