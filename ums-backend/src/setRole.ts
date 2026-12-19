import pool from './db';
import { roleSchema } from './validation';

// Usage: npm run set-role -- <email> <admin|user>
const setRole = async () => {
  const [email, roleArgument] = process.argv.slice(2);
  const role = roleSchema.safeParse(roleArgument);
  if (!email || !role.success) throw new Error('Usage: npm run set-role -- <email> <admin|user>');

  const result = await pool.query('UPDATE users SET role = $1 WHERE lower(email) = lower($2)', [role.data, email]);
  if (result.rowCount === 0) throw new Error(`No user has the email ${email}. Register it first.`);
  console.log(`${email} is now: ${role.data}`);
};

setRole()
  .catch((error: Error) => {
    console.error(error.message);
    process.exitCode = 1;
  })
  .finally(() => pool.end());
