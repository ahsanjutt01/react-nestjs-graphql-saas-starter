import { test, expect } from './fixtures';

test('dashboard and component examples run without a backend', async ({ page }) => {
  const errors: string[] = [];
  const serviceRequests: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('request', request => { if (/graphql|\/backup\/|localhost:3000/.test(request.url())) serviceRequests.push(request.url()); });
  await page.goto('/dashboard');
  await expect(page.getByRole('heading', { name: 'Welcome back' })).toBeVisible();
  await page.getByRole('link', { name: 'Explore components' }).click();
  await expect(page.getByRole('heading', { name: 'Component examples' })).toBeVisible();
  await page.getByRole('button', { name: 'Open example dialog' }).click();
  await page.getByLabel('Name', { exact: true }).fill('Starter');
  await page.getByRole('button', { name: 'Show greeting' }).click();
  await expect(page.getByText('Hello, Starter!')).toBeVisible();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await page.getByRole('tab', { name: 'Table', exact: true }).click();
  await expect(page.getByRole('cell', { name: 'Navigation shell' })).toBeVisible();
  expect(errors).toEqual([]);
  expect(serviceRequests).toEqual([]);
});

test('every theme applies and survives a reload', async ({ page }) => {
  await page.goto('/dashboard');
  const presets = [
    ['Dark Cyan / Teal', 'cyan', 'dark'], ['Dark Emerald', 'emerald', 'dark'],
    ['Dark Violet', 'violet', 'dark'], ['Dark Amber', 'amber', 'dark'],
    ['Dark Indigo', 'indigo', 'dark'], ['OLED Pitch Black', 'oled-black', 'dark'],
    ['Light Cyan / Teal', 'light-cyan', 'light'], ['Light Emerald', 'light-emerald', 'light'],
    ['Light Violet', 'light-violet', 'light'], ['Light Amber', 'light-amber', 'light'],
    ['Light Indigo', 'light-indigo', 'light'], ['Pure Monochrome', 'pure-monochrome', 'light'],
  ];
  for (const [label, id, mode] of presets) {
    await page.getByRole('button', { name: 'Theme', exact: true }).click();
    await page.getByRole('menuitem').filter({ hasText: label }).click();
    await page.reload();
    await expect(page.getByRole('heading', { name: 'Dashboard', exact: true })).toBeVisible();
    if (id === 'cyan') await expect(page.locator('html')).not.toHaveAttribute('data-theme');
    else await expect(page.locator('html')).toHaveAttribute('data-theme', id);
    const colors = await page.evaluate(() => { const style = getComputedStyle(document.body); return { background: style.backgroundColor, text: style.color }; });
    expect(colors.background).not.toBe(colors.text);
    if (id === 'oled-black') expect(colors.background).toBe('rgb(0, 0, 0)');
    if (id === 'pure-monochrome') expect(colors.background).toBe('rgb(255, 255, 255)');
    if (mode === 'dark') await expect(page.locator('html')).toHaveClass(/dark/);
    else await expect(page.locator('html')).not.toHaveClass(/dark/);
  }
});

test('desktop sidebar pin, grouped navigation and workspace menu work', async ({ page }) => {
  await page.goto('/dashboard');
  await page.getByRole('button', { name: 'Pin sidebar', exact: true }).click();
  await page.reload();
  await expect(page.getByRole('button', { name: 'Unpin sidebar', exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Starter', exact: true }).click();
  await page.getByRole('link', { name: 'Blank page', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Blank page', exact: true }).last()).toBeVisible();
  await page.getByRole('button', { name: 'Workspace menu' }).click();
  await page.getByRole('menuitem', { name: 'Settings', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Workspace settings' })).toBeVisible();
});

test('mobile navigation opens, navigates, closes and avoids page overflow', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/dashboard');
  await page.getByRole('button', { name: 'Open navigation' }).click();
  const drawer = page.getByRole('dialog');
  await expect(drawer).toBeVisible();
  await drawer.getByRole('button', { name: 'Starter', exact: true }).click();
  await drawer.getByRole('link', { name: 'Components', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Component examples' })).toBeVisible();
  await expect(drawer).toHaveCount(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});

test('invalid saved theme falls back safely and unknown routes have a recovery link', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('project_starter_theme_config', 'null'));
  await page.goto('/unknown');
  await expect(page.getByRole('heading', { name: 'Page not found', exact: true }).last()).toBeVisible();
  await page.getByRole('link', { name: 'Back to dashboard' }).click();
  await expect(page.getByRole('heading', { name: 'Welcome back' })).toBeVisible();
  await expect(page.locator('html')).toHaveClass(/dark/);
});
