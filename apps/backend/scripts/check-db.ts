import { checkDatabase, pool } from '../src/common/database/database.ts';

try {
  await checkDatabase();
  console.log('PostgreSQL connection verified.');
} catch {
  console.error('PostgreSQL connection failed. Check DATABASE_URL and server availability.');
  process.exitCode = 1;
} finally {
  await pool.end();
}
