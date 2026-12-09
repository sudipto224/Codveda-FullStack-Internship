import { test, expect } from '@playwright/test';

test.describe('Authentication Flow Debug', () => {
  test('Normal user login - capture error', async ({ page }) => {
    const errors = [];
    page.on('console', msg => {
      if (msg.type() === 'error') errors.push(msg.text());
    });

    const responses = [];
    page.on('response', res => {
      if (res.url().includes('/auth/')) {
        responses.push({ url: res.url(), status: res.status() });
      }
    });

    await page.goto('http://localhost:5173/login');
    await page.fill('input[name="email"]', 'demouser2026@example.com');
    await page.fill('input[name="password"]', 'DemoPass123!');
    await page.click('button[type="submit"]');

    // Wait a bit for any error toast
    await page.waitForTimeout(2000);

    console.log('Responses:', JSON.stringify(responses));
    console.log('Console errors:', JSON.stringify(errors));
    console.log('Final URL:', page.url());
    console.log('Page title:', await page.title());

    // Check if error message is visible
    const errorText = await page.locator('.form-error').textContent();
    const toastText = await page.locator('.toast').textContent();
    console.log('Form error:', errorText);
    console.log('Toast:', toastText);
  });
});
