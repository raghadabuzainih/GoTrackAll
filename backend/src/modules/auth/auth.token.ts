import type { CookieOptions, Response } from 'express';
import jwt from 'jsonwebtoken';
import { env, isProduction } from '../../config/env.js';

export const AUTH_COOKIE_NAME = 'gta_token';

const TOKEN_LIFETIME_SECONDS = 7 * 24 * 60 * 60; // 7 days

// The same options must be used when setting and clearing the cookie
const cookieOptions: CookieOptions = {
  httpOnly: true, // JavaScript in the browser cannot read it
  secure: isProduction, // HTTPS only in production (localhost uses http)
  sameSite: 'lax', // not sent on cross-site POST/PATCH/DELETE requests
  path: '/',
};

export type AuthTokenPayload = {
  userId: string;
  tokenVersion: number;
};

/** Creates a signed JWT for a user. */
export function signAuthToken(userId: string, tokenVersion: number): string {
  return jwt.sign({ tv: tokenVersion }, env.JWT_SECRET, {
    subject: userId,
    expiresIn: TOKEN_LIFETIME_SECONDS
  });
}

/** Returns the token's data if it is valid and not expired, otherwise null. */
export function verifyAuthToken(token: string): AuthTokenPayload | null {
  try {
    const payload = jwt.verify(token, env.JWT_SECRET, { algorithms: ['HS256'] });

    if (typeof payload === 'string' || typeof payload.sub !== 'string' || typeof payload.tv !== 'number') {
      return null;
    }
    return { userId: payload.sub, tokenVersion: payload.tv };
  } catch {
    // Invalid signature, expired, malformed...
    return null;
  }
}

export function setAuthCookie(res: Response, token: string): void {
  res.cookie(AUTH_COOKIE_NAME, token, { ...cookieOptions, maxAge: TOKEN_LIFETIME_SECONDS * 1000 });
}

export function clearAuthCookie(res: Response): void {
  res.clearCookie(AUTH_COOKIE_NAME, cookieOptions);
}
