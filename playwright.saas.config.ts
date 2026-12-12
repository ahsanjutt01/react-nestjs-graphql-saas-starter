import { defineConfig, devices } from '@playwright/test';

const origin = 'http://127.0.0.1:14181';
if (!process.env.DATABASE_URL || new URL(process.env.DATABASE_URL).pathname !== '/starter_saas_test' ||
    !process.env.MAIL_OUTBOX || process.env.SMTP_URL) {
  throw new Error('Use the dedicated starter_saas_test database and an isolated MAIL_OUTBOX with SMTP disabled.');
}

export default defineConfig({
  testDir: './e2e/saas',
  workers: 1,
  outputDir: './test-results/saas',
  use: { ...devices['Desktop Chrome'], baseURL: origin },
  webServer: [
    {
      command: 'npm run build:api && node apps/backend/dist/main.js',
      url: 'http://127.0.0.1:15182/api/health',
      env: { API_PORT: '15182', AUTH_ORIGIN: origin, NODE_ENV: 'test' },
    },
    {
      command: 'npm run dev -- --port 14181 --strictPort',
      url: origin,
      env: { API_PORT: '15182', AUTH_ORIGIN: origin },
    },
  ],
});
