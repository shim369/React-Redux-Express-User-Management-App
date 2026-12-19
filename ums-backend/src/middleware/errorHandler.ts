import type { ErrorRequestHandler, RequestHandler } from 'express';
import { ZodError } from 'zod';

const UNIQUE_VIOLATION = '23505';

export const notFound: RequestHandler = (_req, res) => {
  res.status(404).json({ error: 'Not found.' });
};

export const errorHandler: ErrorRequestHandler = (error, _req, res, next) => {
  if (res.headersSent) {
    next(error);
    return;
  }
  if (error instanceof ZodError) {
    res.status(400).json({ error: error.issues[0]?.message ?? 'Invalid request.' });
    return;
  }
  if (error?.code === UNIQUE_VIOLATION) {
    res.status(409).json({ error: 'This email is already registered.' });
    return;
  }
  // Malformed or oversized JSON bodies.
  if (typeof error?.status === 'number' && error.status >= 400 && error.status < 500) {
    res.status(error.status).json({ error: 'Invalid request.' });
    return;
  }
  console.error(error);
  res.status(500).json({ error: 'Internal server error.' });
};
