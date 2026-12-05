import type { Request, Response } from 'express';
import { getAuthUser } from '../../middlewares/auth.middleware.js';
import { notFound } from '../../utils/app-error.js';
import { changePassword, findUserById, loginUser, registerUser, toPublicUser } from './auth.service.js';
import { clearAuthCookie, setAuthCookie, signAuthToken } from './auth.token.js';
import type { ChangePasswordInput, LoginInput, RegisterInput } from './auth.validation.js';

// POST /api/auth/register
export async function register(req: Request, res: Response): Promise<void> {
  const user = await registerUser(req.body as RegisterInput);

  setAuthCookie(res, signAuthToken(user.id, user.tokenVersion));
  res.status(201).json({ data: { user: toPublicUser(user) } });
}

// POST /api/auth/login
export async function login(req: Request, res: Response): Promise<void> {
  const user = await loginUser(req.body as LoginInput);

  setAuthCookie(res, signAuthToken(user.id, user.tokenVersion));
  res.json({ data: { user: toPublicUser(user) } });
}

// POST /api/auth/logout
export function logout(_req: Request, res: Response): void {
  clearAuthCookie(res);
  res.json({ data: { message: 'Logged out' } });
}

// GET /api/auth/me
export async function me(req: Request, res: Response): Promise<void> {
  const { id } = getAuthUser(req);

  const user = await findUserById(id);
  if (!user) {
    throw notFound('User not found');
  }

  res.json({ data: { user: toPublicUser(user) } });
}

// PATCH /api/auth/password
export async function updatePassword(req: Request, res: Response): Promise<void> {
  const { id } = getAuthUser(req);
  const user = await changePassword(id, req.body as ChangePasswordInput);

  // Old tokens are now invalid; give this device a fresh one so the user stays logged in here
  setAuthCookie(res, signAuthToken(user.id, user.tokenVersion));
  res.json({ data: { message: 'Password changed' } });
}
