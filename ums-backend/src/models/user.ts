import pool from '../db';

/** What the API may return. The password hash is never part of it. */
export interface User {
  id: number;
  username: string;
  email: string;
  created_at: Date;
}

export interface UserWithPassword extends User {
  password: string;
}

const PUBLIC_COLUMNS = 'id, username, email, created_at';

export const getAllUsers = async (): Promise<User[]> => {
  const result = await pool.query<User>(`SELECT ${PUBLIC_COLUMNS} FROM users ORDER BY created_at DESC, id DESC`);
  return result.rows;
};

export const getUserById = async (id: number): Promise<User | null> => {
  const result = await pool.query<User>(`SELECT ${PUBLIC_COLUMNS} FROM users WHERE id = $1`, [id]);
  return result.rows[0] ?? null;
};

/** Only for checking a login. */
export const getUserWithPasswordByEmail = async (email: string): Promise<UserWithPassword | null> => {
  const result = await pool.query<UserWithPassword>(
    `SELECT ${PUBLIC_COLUMNS}, password FROM users WHERE lower(email) = lower($1)`,
    [email]
  );
  return result.rows[0] ?? null;
};

export const createUser = async (username: string, email: string, passwordHash: string): Promise<User> => {
  const result = await pool.query<User>(
    `INSERT INTO users (username, email, password) VALUES ($1, $2, $3) RETURNING ${PUBLIC_COLUMNS}`,
    [username, email, passwordHash]
  );
  return result.rows[0]!;
};

/** Keeps the current password when passwordHash is null. */
export const updateUser = async (
  id: number,
  username: string,
  email: string,
  passwordHash: string | null
): Promise<User | null> => {
  const result = await pool.query<User>(
    `UPDATE users SET username = $1, email = $2, password = COALESCE($3, password)
     WHERE id = $4 RETURNING ${PUBLIC_COLUMNS}`,
    [username, email, passwordHash, id]
  );
  return result.rows[0] ?? null;
};

export const deleteUser = async (id: number): Promise<boolean> => {
  const result = await pool.query('DELETE FROM users WHERE id = $1', [id]);
  return result.rowCount === 1;
};
