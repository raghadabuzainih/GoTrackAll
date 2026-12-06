import type { Request, Response } from 'express';
import { getAuthUser } from '../../middlewares/auth.middleware.js';
import { toPublicUser } from '../auth/auth.service.js';
import { updateProfile } from './users.service.js';
import type { UpdateProfileInput } from './users.validation.js';

// PATCH /api/users/me
export async function updateMe(req: Request, res: Response): Promise<void> {
  const { id } = getAuthUser(req);
  const user = await updateProfile(id, req.body as UpdateProfileInput);
  res.json({ data: { user: toPublicUser(user) } });
}
