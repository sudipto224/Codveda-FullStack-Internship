import { test, expect } from '@playwright/test';

test.describe('Authentication Flow', () => {
  test('Admin login redirects to /admin', async ({ page }) => {
    await page.goto('http://localhost:5173/login');
    await page.fill('input[name="email"]', 'admin@codveda.com');
    await page.fill('input[name="password"]', 'Admin@123');
    await page.click('button[type="submit"]');
    await expect(page).toHaveURL(/.*\/admin/);
  });

  test('Normal user login redirects to /user', async ({ page }) => {
    await page.goto('http://localhost:5173/login');
    await page.fill('input[name="email"]', 'demouser2026@example.com');
    await page.fill('input[name="password"]', 'DemoUser@123');
    await page.click('button[type="submit"]');
    await expect(page).toHaveURL(/.*\/user/);
  });

  test('Authenticated user visiting /login redirects to dashboard', async ({ page }) => {
    await page.goto('http://localhost:5173/login');
    await page.fill('input[name="email"]', 'admin@codveda.com');
    await page.fill('input[name="password"]', 'Admin@123');
    await page.click('button[type="submit"]');
    await expect(page).toHaveURL(/.*\/admin/);
    await page.goto('http://localhost:5173/login');
    await expect(page).toHaveURL(/.*\/admin/);
  });
});
