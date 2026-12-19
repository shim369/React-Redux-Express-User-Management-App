-- Safe to run more than once, also on a database made before created_at existed.
CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  username VARCHAR(100) NOT NULL,
  email VARCHAR(100) NOT NULL,
  password VARCHAR(100) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE users ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ NOT NULL DEFAULT now();

-- One account per email, ignoring case. Fails if the table already holds duplicates: remove them first.
CREATE UNIQUE INDEX IF NOT EXISTS users_email_key ON users (lower(email));
