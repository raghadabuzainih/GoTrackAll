import type { NextFunction, Request, Response } from 'express';
import { findUserById } from '../modules/auth/auth.service.js';
import { AUTH_COOKIE_NAME, verifyAuthToken } from '../modules/auth/auth.token.js';
import type { AuthUser } from '../types/express.js';
import { unauthorized } from '../utils/app-error.js';

/**
 * Protects a route: only logged-in users get through.
 * Reads the token from the cookie, verifies it, and sets `req.user`.
 */
export async function requireAuth(req: Request, _res: Response, next: NextFunction): Promise<void> {
  const token: unknown = req.cookies?.[AUTH_COOKIE_NAME];
  if (typeof token !== 'string') {
    throw unauthorized('Not authenticated');
  }

  const payload = verifyAuthToken(token);
  if (!payload) {
    throw unauthorized('Session expired, please log in again');
  }

  const user = await findUserById(payload.userId);

  // The user was deleted, or the password was changed after this token was issued
  if (!user || user.tokenVersion !== payload.tokenVersion) {
    throw unauthorized('Session expired, please log in again');
  }

  req.user = { id: user.id, timezone: user.timezone };
  next();
}

/** Use in controllers of protected routes to get the logged-in user. */
export function getAuthUser(req: Request): AuthUser {
  if (!req.user) {
    // Only happens if a route forgot to use requireAuth
    throw unauthorized('Not authenticated');
  }
  return req.user;
}
