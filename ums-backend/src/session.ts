import type { CookieOptions, Response } from 'express';
import jwt from 'jsonwebtoken';
import { config } from './config';

export const SESSION_COOKIE = 'session';
const SESSION_SECONDS = 60 * 60;

// httpOnly keeps the token away from page scripts, and SameSite=Strict keeps other sites from using it.
const cookieOptions: CookieOptions = {
  httpOnly: true,
  sameSite: 'strict',
  secure: config.NODE_ENV === 'production',
  path: '/api',
};

/** Sets the session cookie and returns when it expires (ISO 8601). */
export const startSession = (res: Response, userId: number): string => {
  const token = jwt.sign({}, config.JWT_SECRET, {
    algorithm: 'HS256',
    subject: String(userId),
    expiresIn: SESSION_SECONDS,
  });
  res.cookie(SESSION_COOKIE, token, { ...cookieOptions, maxAge: SESSION_SECONDS * 1000 });
  return new Date(Date.now() + SESSION_SECONDS * 1000).toISOString();
};

export const endSession = (res: Response): void => {
  res.clearCookie(SESSION_COOKIE, cookieOptions);
};

/** Returns the user id and expiry of a valid token, or null. */
export const readSession = (token: unknown): { userId: number; expiresAt: string } | null => {
  if (typeof token !== 'string') return null;
  try {
    const payload = jwt.verify(token, config.JWT_SECRET, { algorithms: ['HS256'] });
    if (typeof payload === 'string' || !payload.sub || !payload.exp) return null;
    return { userId: Number(payload.sub), expiresAt: new Date(payload.exp * 1000).toISOString() };
  } catch {
    return null;
  }
};
