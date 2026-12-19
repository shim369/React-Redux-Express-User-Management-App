import { ipKeyGenerator } from 'express-rate-limit';
import jwt from 'jsonwebtoken';
import request from 'supertest';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { UserChanges, UserWithPassword } from './models/user';

// The database is replaced by an array. Everything above the model runs for real.
const db = vi.hoisted(() => ({ rows: [] as UserWithPassword[], nextId: 1 }));

vi.mock('./models/user', () => {
  const toPublic = ({ password: _password, ...user }: UserWithPassword) => user;
  const find = (id: number) => db.rows.find((row) => row.id === id);
  return {
    getAllUsers: async () => db.rows.map(toPublic),
    getUserById: async (id: number) => {
      const row = find(id);
      return row ? toPublic(row) : null;
    },
    getUserWithPasswordByEmail: async (email: string) =>
      db.rows.find((row) => row.email === email.toLowerCase()) ?? null,
    createUser: async (username: string, email: string, password: string) => {
      if (db.rows.some((row) => row.email === email)) throw Object.assign(new Error('duplicate'), { code: '23505' });
      const row = { id: db.nextId++, username, email, password, created_at: new Date(), role: 'user' as const, status: 'active' as const };
      db.rows.push(row);
      return toPublic(row);
    },
    updateUser: async (id: number, changes: UserChanges) => {
      const row = find(id);
      if (!row) return null;
      const { username, email, passwordHash = row.password, role = row.role, status = row.status } = changes;
      Object.assign(row, { username, email, password: passwordHash, role, status });
      return toPublic(row);
    },
    deleteUser: async (id: number) => {
      const before = db.rows.length;
      db.rows = db.rows.filter((row) => row.id !== id);
      return db.rows.length < before;
    },
  };
});

const { default: app } = await import('./app');
const { loginLimiter, registerLimiter } = await import('./middleware/rateLimit');

const aiko = { username: 'Aiko Tanaka', email: 'aiko@example.com', password: 'correct-horse' };
const ken = { username: 'Ken Sato', email: 'ken@example.com', password: 'battery-staple' };

const signIn = async (user: typeof aiko) => {
  const agent = request.agent(app);
  const created = await agent.post('/api/users/register').send(user).expect(201);
  const login = await agent.post('/api/users/login').send({ email: user.email, password: user.password }).expect(200);
  return { agent, id: created.body.id as number, login };
};

beforeEach(() => {
  db.rows = [];
  // The limits are real, so each test starts with fresh counters for the local address.
  for (const ip of ['127.0.0.1', '::ffff:127.0.0.1', '::1']) {
    for (const limiter of [loginLimiter, registerLimiter]) limiter.resetKey(ipKeyGenerator(ip));
  }
});

describe('register', () => {
  it('never returns the password', async () => {
    const res = await request(app).post('/api/users/register').send(aiko).expect(201);
    expect(res.body).not.toHaveProperty('password');
    expect(db.rows[0]?.password).toMatch(/^\$2b\$12\$/);
  });

  it.each([
    ['a short password', { ...aiko, password: 'short' }],
    ['a password over 72 bytes', { ...aiko, password: 'あ'.repeat(25) }],
    ['a bad email', { ...aiko, email: 'nope' }],
    ['a blank name', { ...aiko, username: '  ' }],
    ['a non-string value', { ...aiko, email: { $ne: null } }],
  ])('refuses %s', async (_name, body) => {
    await request(app).post('/api/users/register').send(body).expect(400);
    expect(db.rows).toHaveLength(0);
  });

  it('refuses an email that is taken, ignoring case', async () => {
    await request(app).post('/api/users/register').send(aiko).expect(201);
    await request(app).post('/api/users/register').send({ ...aiko, email: 'AIKO@example.com' }).expect(409);
  });
});

describe('session', () => {
  it('keeps the token in a protected cookie and out of the body', async () => {
    const { login } = await signIn(aiko);
    const cookie = String(login.headers['set-cookie']);
    expect(cookie).toContain('HttpOnly');
    expect(cookie).toContain('SameSite=Strict');
    expect(login.body).not.toHaveProperty('token');
    expect(login.body.user).not.toHaveProperty('password');
  });

  it('gives the same answer for an unknown email and a wrong password', async () => {
    await signIn(aiko);
    const wrong = await request(app).post('/api/users/login').send({ email: aiko.email, password: 'wrong-pass' }).expect(401);
    const unknown = await request(app).post('/api/users/login').send({ email: 'no@example.com', password: 'wrong-pass' }).expect(401);
    expect(wrong.body).toEqual(unknown.body);
  });

  it('ends on logout', async () => {
    const { agent } = await signIn(aiko);
    await agent.get('/api/users/me').expect(200);
    await agent.post('/api/users/logout').expect(204);
    await agent.get('/api/users/me').expect(401);
  });

  it('refuses a token signed with another key, and an unsigned one', async () => {
    const { id } = await signIn(aiko);
    const forged = jwt.sign({}, 'another-secret-another-secret-123', { subject: String(id), expiresIn: 60 });
    const unsigned = jwt.sign({}, '', { algorithm: 'none', subject: String(id), expiresIn: 60 });
    for (const token of [forged, unsigned]) {
      await request(app).get('/api/users/me').set('Cookie', `session=${token}`).expect(401);
    }
  });
});

describe('access', () => {
  it.each([
    ['get', '/api/users'],
    ['get', '/api/users/1'],
    ['put', '/api/users/1'],
    ['delete', '/api/users/1'],
  ] as const)('needs a login for %s %s', async (method, url) => {
    await request(app)[method](url).expect(401);
  });

  it('lets users see others but change only themselves', async () => {
    const first = await signIn(aiko);
    const second = await signIn(ken);
    const list = await first.agent.get('/api/users').expect(200);
    expect(list.body).toHaveLength(2);
    expect(JSON.stringify(list.body)).not.toContain('password');

    await first.agent.get(`/api/users/${second.id}`).expect(200);
    await first.agent.put(`/api/users/${second.id}`).send({ username: 'x', email: 'x@example.com' }).expect(403);
    await first.agent.delete(`/api/users/${second.id}`).expect(403);
    expect(db.rows).toHaveLength(2);
  });

  it('keeps the password when a profile is saved without one', async () => {
    const { agent, id } = await signIn(aiko);
    const before = db.rows[0]?.password;
    await agent.put(`/api/users/${id}`).send({ username: 'Aiko T', email: aiko.email }).expect(200);
    expect(db.rows[0]).toMatchObject({ username: 'Aiko T', password: before });
  });

  it('ends the session of a deleted user', async () => {
    const { agent, id } = await signIn(aiko);
    const other = request.agent(app);
    await other.post('/api/users/login').send({ email: aiko.email, password: aiko.password }).expect(200);
    await agent.delete(`/api/users/${id}`).expect(204);
    await other.get('/api/users/me').expect(401);
  });
});

describe('admin', () => {
  const signInAdmin = async () => {
    const admin = await signIn(aiko);
    db.rows[0]!.role = 'admin';
    const other = await signIn(ken);
    return { admin, other };
  };
  const kenProfile = { username: ken.username, email: ken.email };

  it('edits and deletes other users without losing the session', async () => {
    const { admin, other } = await signInAdmin();
    await admin.agent.put(`/api/users/${other.id}`).send({ ...kenProfile, username: 'Ken S' }).expect(200);
    await admin.agent.delete(`/api/users/${other.id}`).expect(204);
    await admin.agent.delete(`/api/users/${other.id}`).expect(404);
    await admin.agent.get('/api/users/me').expect(200);
  });

  it('suspends a user, which ends the session and blocks login', async () => {
    const { admin, other } = await signInAdmin();
    await admin.agent.put(`/api/users/${other.id}`).send({ ...kenProfile, status: 'suspended' }).expect(200);
    await other.agent.get('/api/users/me').expect(401);
    const credentials = { email: ken.email, password: ken.password };
    await request(app).post('/api/users/login').send(credentials).expect(403);

    await admin.agent.put(`/api/users/${other.id}`).send({ ...kenProfile, status: 'active' }).expect(200);
    await request(app).post('/api/users/login').send(credentials).expect(200);
  });

  it('cannot be gained by registering or by editing yourself', async () => {
    await request(app).post('/api/users/register').send({ ...ken, email: 'x@example.com', role: 'admin' }).expect(201);
    expect(db.rows[0]?.role).toBe('user');
    const { agent, id } = await signIn(ken);
    await agent.put(`/api/users/${id}`).send({ ...kenProfile, role: 'admin' }).expect(403);
    expect(db.rows.every((row) => row.role === 'user')).toBe(true);
  });

  it('cannot change its own role or status', async () => {
    const { admin } = await signInAdmin();
    const body = { username: aiko.username, email: aiko.email };
    await admin.agent.put(`/api/users/${admin.id}`).send({ ...body, role: 'user' }).expect(403);
    await admin.agent.put(`/api/users/${admin.id}`).send({ ...body, status: 'suspended' }).expect(403);
  });
});

describe('requests', () => {
  it('answers 400 to malformed JSON and 404 to a bad id', async () => {
    await request(app).post('/api/users/login').set('Content-Type', 'application/json').send('{').expect(400);
    const { agent } = await signIn(aiko);
    await agent.get('/api/users/abc').expect(404);
  });

  it('allows only the configured origin', async () => {
    const ok = await request(app).get('/api/users').set('Origin', 'http://localhost:3000');
    const bad = await request(app).get('/api/users').set('Origin', 'https://evil.example');
    expect(ok.headers['access-control-allow-origin']).toBe('http://localhost:3000');
    expect(bad.headers['access-control-allow-origin']).toBeUndefined();
  });

  it('blocks repeated failed logins', async () => {
    let status = 0;
    for (let i = 0; i < 11 && status !== 429; i++) {
      status = (await request(app).post('/api/users/login').send({ email: 'no@example.com', password: 'wrong-pass' })).status;
    }
    expect(status).toBe(429);
  });
});
