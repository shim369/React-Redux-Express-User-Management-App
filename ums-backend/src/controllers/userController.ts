import type { RequestHandler } from 'express';
import bcrypt from 'bcrypt';
import {
  createUser,
  deleteUser,
  getAllUsers,
  getUserById,
  getUserWithPasswordByEmail,
  updateUser,
} from '../models/user';
import { endSession, startSession } from '../session';
import { idSchema, loginSchema, registerSchema, updateSchema } from '../validation';

const SALT_ROUNDS = 12;
// Compared when the email is unknown, so both cases take the same time.
const DUMMY_HASH = bcrypt.hashSync('no-such-user', SALT_ROUNDS);

export const register: RequestHandler = async (req, res) => {
  const { username, email, password } = registerSchema.parse(req.body);
  const user = await createUser(username, email, await bcrypt.hash(password, SALT_ROUNDS));
  res.status(201).json(user);
};

export const login: RequestHandler = async (req, res) => {
  const { email, password } = loginSchema.parse(req.body);
  const found = await getUserWithPasswordByEmail(email);
  const matches = await bcrypt.compare(password, found?.password ?? DUMMY_HASH);

  if (!found || !matches) {
    res.status(401).json({ error: 'The email or password is incorrect.' });
    return;
  }

  const { password: _hash, ...user } = found;
  res.json({ user, expiresAt: startSession(res, user.id) });
};

export const logout: RequestHandler = (_req, res) => {
  endSession(res);
  res.status(204).end();
};

export const getSession: RequestHandler = (_req, res) => {
  res.json({ user: res.locals.user, expiresAt: res.locals.expiresAt });
};

export const getUsers: RequestHandler = async (_req, res) => {
  res.json(await getAllUsers());
};

export const getUser: RequestHandler = async (req, res) => {
  const id = idSchema.safeParse(req.params.id);
  const user = id.success ? await getUserById(id.data) : null;
  if (!user) {
    res.status(404).json({ error: 'User not found.' });
    return;
  }
  res.json(user);
};

// requireSelf has already checked that :id is the signed-in user.
export const updateProfile: RequestHandler = async (req, res) => {
  const { username, email, password } = updateSchema.parse(req.body);
  const passwordHash = password ? await bcrypt.hash(password, SALT_ROUNDS) : null;
  const user = await updateUser(res.locals.user.id, username, email, passwordHash);
  if (!user) {
    res.status(404).json({ error: 'User not found.' });
    return;
  }
  res.json(user);
};

export const deleteProfile: RequestHandler = async (_req, res) => {
  await deleteUser(res.locals.user.id);
  endSession(res);
  res.status(204).end();
};
