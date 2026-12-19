import { z } from 'zod';

const username = z.string().trim().min(1, 'Enter a name.').max(100, 'Use 100 characters or fewer for the name.');
const email = z.string().trim().toLowerCase().max(100, 'Use 100 characters or fewer for the email.').pipe(z.email('Enter a valid email address.'));
// bcrypt ignores everything after 72 bytes, so longer passwords are refused instead of silently cut.
const password = z
  .string()
  .min(8, 'Use at least 8 characters for the password.')
  .refine((value) => Buffer.byteLength(value) <= 72, 'The password is too long (72 bytes at most).');

export const roleSchema = z.enum(['user', 'admin']);
const status = z.enum(['active', 'suspended']);

export const registerSchema = z.object({ username, email, password });

export const loginSchema = z.object({
  email: z.string().trim().min(1, 'Enter your email.').max(100),
  password: z.string().min(1, 'Enter your password.').max(200),
});

export const updateSchema = z.object({ username, email, password: password.optional(), role: roleSchema.optional(), status: status.optional() });

export const idSchema = z.coerce.number().int().positive().max(2147483647);
