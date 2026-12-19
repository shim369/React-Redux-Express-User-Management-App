import { readFileSync } from 'node:fs';
import path from 'node:path';
import pool from './db';

const migrate = async () => {
  await pool.query(readFileSync(path.join(__dirname, '../db/schema.sql'), 'utf8'));
  console.log('Database is up to date.');
};

migrate()
  .catch((error) => {
    console.error('Migration failed:', error);
    process.exitCode = 1;
  })
  .finally(() => pool.end());
