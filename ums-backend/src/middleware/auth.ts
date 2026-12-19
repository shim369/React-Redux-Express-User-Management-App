import type { RequestHandler } from 'express';
import { getUserById, type User } from '../models/user';
import { SESSION_COOKIE, endSession, readSession } from '../session';

declare global {
  namespace Express {
    interface Locals {
      user: User;
      expiresAt: string;
    }
  }
}

/** Requires a valid session whose user still exists and is not suspended. */
export const requireAuth: RequestHandler = async (req, res, next) => {
  const session = readSession(req.cookies[SESSION_COOKIE]);
  const user = session && (await getUserById(session.userId));

  if (!session || user?.status !== 'active') {
    endSession(res);
    res.status(401).json({ error: 'Please log in.' });
    return;
  }

  res.locals.user = user;
  res.locals.expiresAt = session.expiresAt;
  next();
};

/** Lets users change their own account, and admins change every account. Use after requireAuth. */
export const requireSelfOrAdmin: RequestHandler = (req, res, next) => {
  const { id, role } = res.locals.user;
  if (role !== 'admin' && String(id) !== req.params.id) {
    res.status(403).json({ error: 'You can only change your own account.' });
    return;
  }
  next();
};
