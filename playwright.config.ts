import { defineConfig, devices } from '@playwright/test';
export default defineConfig({
  testDir: './e2e', testIgnore: '**/saas/**', outputDir: './test-results/frontend', fullyParallel: true, reporter: 'list',
  use: { baseURL: 'http://127.0.0.1:4181', trace: 'retain-on-failure', ...devices['Desktop Chrome'] },
  webServer: {
    command: 'npm run dev -- --port 4181 --strictPort',
    url: 'http://127.0.0.1:4181', reuseExistingServer: false, timeout: 30000,
  },
});
