/**
 * Authentication E2E Tests - Phase 11
 * Tests for registration, login, password change, and session management
 */

const { test, expect } = require('@playwright/test');

const TEST_USER = {
  email: `test${Date.now()}@example.com`,
  username: `testuser_${Date.now()}`,
  password: 'Password123!',
};

test.describe('Authentication', () => {
  test.beforeEach(async ({ page }) => {
    // Navigate to login page
    await page.goto('/login');
  });

  test('should register a new user', async ({ page }) => {
    // Go to register page
    await page.click('text=Register');

    // Fill registration form
    await page.fill('input[name="email"]', TEST_USER.email);
    await page.fill('input[name="username"]', TEST_USER.username);
    await page.fill('input[name="password"]', TEST_USER.password);
    await page.fill('input[name="bio"]', 'Test bio');

    // Submit form
    await page.click('button:has-text("Create Account")');

    // Should be redirected to dashboard or home
    await expect(page).toHaveURL(/^\/(dashboard|$)/);

    // Should see welcome message
    await expect(page.locator('text=Welcome')).toBeVisible();
  });

  test('should login with valid credentials', async ({ page }) => {
    // Go to register page then login
    await page.goto('/register');

    await page.fill('input[name="email"]', TEST_USER.email);
    await page.fill('input[name="username"]', TEST_USER.username);
    await page.fill('input[name="password"]', TEST_USER.password);
    await page.fill('input[name="bio"]', 'Test bio');
    await page.click('button:has-text("Create Account")');

    // Now login
    await page.goto('/login');
    await page.fill('input[name="identifier"]', TEST_USER.email);
    await page.fill('input[name="password"]', TEST_USER.password);
    await page.click('button:has-text("Login")');

    await expect(page).toHaveURL('/');
    await expect(page.locator('text=Hello')).toBeVisible();
  });

  test('should change password', async ({ page }) => {
    // Login first
    await page.goto('/login');
    await page.fill('input[name="email"]', TEST_USER.email);
    await page.fill('input[name="password"]', TEST_USER.password);
    await page.click('button:has-text("Login")');

    await expect(page).toHaveURL('/');

    // Navigate to settings
    await page.click('text=Settings');

    // Go to change password section
    await page.click('text=Change Password');

    // Fill change password form
    await page.fill('input[name="oldPassword"]', TEST_USER.password);
    await page.fill('input[name="newPassword"]', 'NewPassword456!');
    await page.fill('input[name="confirmPassword"]', 'NewPassword456!');
    await page.click('button:has-text("Change Password")');

    // Should see success message
    await expect(page.locator('text=Password changed successfully')).toBeVisible({ timeout: 5000 });
  });
});