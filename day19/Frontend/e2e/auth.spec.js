import { expect, test } from '@playwright/test'

test.describe('Authentication screens', () => {
  test('login form links to registration', async ({ page }) => {
    await page.goto('/login')
    await expect(page.getByRole('heading', { name: 'Sign in to Specter' })).toBeVisible()
    await page.getByRole('link', { name: 'Create an account' }).click()
    await expect(page).toHaveURL(/\/register$/)
    await expect(page.getByRole('heading', { name: 'Create your account' })).toBeVisible()
  })

  test('registration form links back to login', async ({ page }) => {
    await page.goto('/register')
    await expect(page.getByLabel('Username')).toBeVisible()
    await page.getByRole('link', { name: 'Sign in' }).click()
    await expect(page).toHaveURL(/\/login$/)
  })
})
