import { test, expect } from './fixtures';

test('dummy dashboard filters cards, charts, and orders without a backend', async ({ page }) => {
  const errors: string[] = [];
  const serviceRequests: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('request', request => { if (/graphql|localhost:3000/.test(request.url())) serviceRequests.push(request.url()); });
  await page.goto('/dashboard');
  await expect(page.getByText('Demo data', { exact: true })).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  expect(await page.evaluate(() => document.fonts.check('12px "Geist Variable"'))).toBe(true);
  await expect(page.getByRole('img', { name: 'Daily sales and collections chart' })).toBeVisible();
  await expect(page.getByRole('img', { name: /Revenue by channel:/ })).toBeVisible();
  await page.screenshot({ path: 'test-results/dashboard-desktop-dark.png', fullPage: true });
  const revenue30 = await page.getByTestId('metric-total-revenue').innerText();
  await expect(page.getByRole('cell', { name: 'Harbor Collective' })).toBeVisible();
  await page.getByRole('combobox', { name: 'Dashboard period' }).click();
  await page.getByRole('option', { name: 'Last 7 days', exact: true }).click();
  await expect(page.getByText(/Showing last 7 days/)).toBeVisible();
  await expect(page.getByTestId('metric-total-revenue')).not.toHaveText(revenue30);
  await expect(page.getByRole('cell', { name: 'Harbor Collective' })).toHaveCount(0);
  await expect(page.getByText('4 orders', { exact: true })).toBeVisible();
  await page.getByRole('textbox', { name: 'Search orders' }).fill('Northstar');
  await expect(page.getByRole('cell', { name: 'Northstar Studio' })).toBeVisible();
  await expect(page.getByText('1 order', { exact: true })).toBeVisible();
  await page.getByRole('textbox', { name: 'Search orders' }).fill('no-such-customer');
  await expect(page.getByText('No orders match your search.')).toBeVisible();
  expect(errors).toEqual([]);
  expect(serviceRequests).toEqual([]);
});

test('dashboard stays usable on mobile and with a light theme', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/dashboard');
  await page.getByRole('button', { name: 'Theme', exact: true }).click();
  await page.getByRole('menuitem').filter({ hasText: 'Light Emerald' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light-emerald');
  await expect(page.getByRole('img', { name: 'Daily sales and collections chart' })).toBeVisible();
  await page.getByRole('textbox', { name: 'Search orders' }).fill('Northstar');
  await expect(page.getByRole('cell', { name: 'Northstar Studio' })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  await page.screenshot({ path: 'test-results/dashboard-mobile-light.png', fullPage: true });
});
