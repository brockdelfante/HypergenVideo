import { test, expect } from '@playwright/test';

test('login and view projects', async ({ page }) => {
  // Go to the home page
  await page.goto('/');

  // Wait for the loader to disappear or login form to appear
  await page.waitForSelector('input[type="password"]', { timeout: 15000 });

  // Enter the secret
  await page.fill('input[type="password"]', 'change-me-to-a-strong-random-string');
  await page.click('button:has-text("Sign in")');

  // Should be redirected to projects page
  await expect(page).toHaveURL(/.*projects/, { timeout: 10000 });
  // In ProjectsPage, h1 contains "HypergenVideo", and there's a "New project" link
  await expect(page.locator('h1')).toContainText('HypergenVideo');
  await expect(page.locator('a:has-text("New project")')).toBeVisible();
});
