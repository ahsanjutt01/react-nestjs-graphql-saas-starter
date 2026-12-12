import pg from 'pg';

if (!process.env.DATABASE_URL) {
  throw new Error('DATABASE_URL is required. Configure the server environment before starting.');
}

export const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
  max: 5,
  connectionTimeoutMillis: 3000,
  idleTimeoutMillis: 10000,
  statement_timeout: 5000,
  application_name: 'project-ui-starter',
});

pool.on('error', () => {
  console.error('An idle PostgreSQL connection failed.');
});

export async function checkDatabase() {
  await pool.query('SELECT 1');
}
