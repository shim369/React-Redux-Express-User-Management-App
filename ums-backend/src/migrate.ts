import { readFileSync } from 'node:fs';
import path from 'node:path';
import pool from './db';

// The oldest account keeps the email. The others stay, with a placeholder an admin can correct.
const RENAME_DUPLICATES = `
  WITH ranked AS (
    SELECT id, email, row_number() OVER (PARTITION BY lower(email) ORDER BY id) AS position FROM users
  )
  UPDATE users SET email = 'duplicate-' || users.id || '@duplicate.invalid'
  FROM ranked WHERE ranked.id = users.id AND ranked.position > 1
  RETURNING users.id, ranked.email AS old_email, users.email AS new_email`;

const migrate = async () => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    await client.query(readFileSync(path.join(__dirname, '../db/schema.sql'), 'utf8'));
    const renamed = await client.query<{ id: number; old_email: string; new_email: string }>(RENAME_DUPLICATES);
    await client.query('CREATE UNIQUE INDEX IF NOT EXISTS users_email_key ON users (lower(email))');
    await client.query('COMMIT');

    for (const row of renamed.rows) {
      console.log(`User ${row.id}: ${row.old_email} was taken by an older account, changed to ${row.new_email}`);
    }
    console.log('Database is up to date.');
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
};

migrate()
  .catch((error) => {
    console.error('Migration failed:', error);
    process.exitCode = 1;
  })
  .finally(() => pool.end());
