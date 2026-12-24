/**
 * Settings E2E Tests - Phase 11
 * Tests for profile editing, session management, and hidden words filter
 */

const { test, expect } = require('@playwright/test');

test.describe('Settings', () => {
  test.beforeEach(async ({ page, request }) => {
    // Login before each test
    await request.post('/api/auth/login', {
      data: {
        email: 'testuser@example.com',
        password: 'password123',
      },
    });
    await page.goto('/');
  });

  test('should navigate to settings page', async ({ page }) => {
    // Click settings from profile dropdown
    await page.click('text=Settings');

    await expect(page).toHaveURL('/settings');
    await expect(page.locator('h1')).toContainText('Settings');
  });

  test('should update profile name and bio', async ({ page, request }) => {
    // Login
    await request.post('/api/auth/login', {
      data: {
        email: 'testuser@example.com',
        password: 'password123',
      },
    });
    await page.goto('/');

    // Navigate to settings
    await page.click('text=Settings');

    // Update profile
    await page.fill('input[name="name"]', 'Updated Name');
    await page.fill('textarea[name="bio"]', 'Updated bio text');
    await page.click('button:has-text("Update Profile")');

    // Should see success toast
    await expect(page.locator('text=Profile updated successfully')).toBeVisible({ timeout: 5000 });
  });

  test('should terminate a session', async ({ page, request }) => {
    // Login
    await request.post('/api/auth/login', {
      data: {
        email: 'testuser@example.com',
        password: 'password123',
      },
    });
    await page.goto('/');

    // Navigate to settings > security
    await page.click('text=Settings');
    await page.click('text=Security');

    // Should see active sessions
    await expect(page.locator('text=Active Sessions')).toBeVisible();

    // Terminate a session (first one if available)
    const terminateBtn = page.locator('button[title="Terminate session"]');
    const count = await terminateBtn.count();
    if (count > 0) {
      await terminateBtn.first().click();
      await expect(page.locator('text=Session terminated successfully')).toBeVisible({ timeout: 5000 });
    }
  });

  test('should terminate all sessions', async ({ page, request }) => {
    // Login
    await request.post('/api/auth/login', {
      data: {
        email: 'testuser@example.com',
        password: 'password123',
      },
    });
    await page.goto('/');

    // Navigate to settings > security
    await page.click('text=Settings');
    await page.click('text=Security');

    // Terminate all sessions
    await page.click('button:has-text("Terminate All Other Sessions")');
    await expect(page.locator('text=All other sessions terminated successfully')).toBeVisible({ timeout: 5000 });
  });

  test('should add a hidden word', async ({ page, request }) => {
    // Login
    await request.post('/api/auth/login', {
      data: {
        email: 'testuser@example.com',
        password: 'password123',
      },
    });
    await page.goto('/');

    // Navigate to settings > social (hidden words)
    await page.click('text=Settings');
    await page.click('text=Social');

    // Add hidden word
    await page.fill('input[placeholder*="Add a hidden word"]', 'spam');
    await page.click('button:has-text("Add Word")');

    // Should see success
    await expect(page.locator('text=Hidden word added successfully')).toBeVisible({ timeout: 5000 });
  });

  test('should remove a hidden word', async ({ page, request }) => {
    // Login
    await request.post('/api/auth/login', {
      data: {
        email: 'testuser@example.com',
        password: 'password123',
      },
    });
    await page.goto('/');

    // Navigate to settings > social
    await page.click('text=Settings');
    await page.click('text=Social');

    // First add a word
    await page.fill('input[placeholder*="Add a hidden word"]', 'hate');
    await page.click('button:has-text("Add Word")');
    await expect(page.locator('text=Hidden word added successfully')).toBeVisible({ timeout: 5000 });

    // Now remove it
    const removeBtn = page.locator('button[title="Remove word"]');
    const count = await removeBtn.count();
    if (count > 0) {
      await removeBtn.first().click();
      await expect(page.locator('text=Hidden word removed successfully')).toBeVisible({ timeout: 5000 });
    }
  });
});