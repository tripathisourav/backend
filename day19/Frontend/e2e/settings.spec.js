import { expect, test } from '@playwright/test'

const email = process.env.SPECTER_E2E_EMAIL
const password = process.env.SPECTER_E2E_PASSWORD

test.describe('Appearance settings', () => {
  test.beforeEach(async ({ page }) => {
    test.skip(!email || !password, 'Set SPECTER_E2E_EMAIL and SPECTER_E2E_PASSWORD for authenticated settings tests.')
    await page.goto('/login')
    await page.getByLabel('Email or username').fill(email)
    await page.getByLabel('Password').fill(password)
    await page.getByRole('button', { name: 'Sign in' }).click()
    await expect(page).toHaveURL('/')
    await page.getByRole('button', { name: 'Open account menu' }).click()
    await page.getByRole('link', { name: 'Settings' }).click()
  })

  test('persists a selected theme across route changes', async ({ page }) => {
    await expect(page.getByRole('heading', { name: 'Settings' })).toBeVisible()
    await page.getByLabel('Color theme').selectOption('dark')
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
    await page.getByRole('link', { name: 'Manage hidden words' }).click()
    await page.goBack()
    await expect(page.getByLabel('Color theme')).toHaveValue('dark')
  })
})
