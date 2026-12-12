import { test as base } from '@playwright/test';

export { expect } from '@playwright/test';

export const test = base.extend({
  page: async ({ page }, use) => {
    await page.route('**/api/auth/get-session', route => route.fulfill({
      json: { user: { name: 'Demo Tester', email: 'demo@example.test', emailVerified: true } },
    }));
    await use(page);
  },
});
