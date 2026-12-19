import { rateLimit } from 'express-rate-limit';

const message = { error: 'Too many attempts. Please try again later.' };
const common = { standardHeaders: 'draft-8', legacyHeaders: false, message } as const;

/** Counts failed logins only. */
export const loginLimiter = rateLimit({
  ...common,
  windowMs: 15 * 60 * 1000,
  limit: 10,
  skipSuccessfulRequests: true,
});

export const registerLimiter = rateLimit({ ...common, windowMs: 60 * 60 * 1000, limit: 20 });

export const apiLimiter = rateLimit({ ...common, windowMs: 60 * 1000, limit: 200 });
