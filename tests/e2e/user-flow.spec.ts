/**
 * E2E tests for core user flows
 */

import { test, expect } from '@playwright/test'

test.describe('Formula Generation Flow', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/')
  })

  test('should display the main page', async ({ page }) => {
    await expect(page).toHaveTitle(/Excel Formula Bot/i)
    await expect(page.locator('textarea')).toBeVisible()
    await expect(page.locator('button:has-text("Generate")')).toBeVisible()
  })

  test('should generate a formula', async ({ page }) => {
    // Fill in the form
    await page.fill('textarea', 'How to sum column A?')
    await page.click('input[value="excel"]') // Select Excel platform

    // Click generate button
    await page.click('button:has-text("Generate")')

    // Wait for result (may take a few seconds)
    await expect(page.locator('text=/=SUM/i')).toBeVisible({ timeout: 10000 })

    // Check that formula is displayed
    const formula = await page.locator('code, pre').first().textContent()
    expect(formula).toContain('=')
  })

  test('should show error for empty input', async ({ page }) => {
    // Try to generate without input
    await page.click('button:has-text("Generate")')

    // Should show error (either validation or API error)
    // The exact error message depends on implementation
    await expect(
      page.locator('text=/error|invalid|required/i')
    ).toBeVisible({ timeout: 5000 })
  })

  test('should allow platform selection', async ({ page }) => {
    await page.fill('textarea', 'How to sum?')

    // Select Excel
    await page.click('input[value="excel"]')
    await expect(page.locator('input[value="excel"]')).toBeChecked()

    // Select Sheets
    await page.click('input[value="sheets"]')
    await expect(page.locator('input[value="sheets"]')).toBeChecked()
  })

  test('should copy formula to clipboard', async ({ page, context }) => {
    // Grant clipboard permissions
    await context.grantPermissions(['clipboard-read', 'clipboard-write'])

    // Generate a formula first
    await page.fill('textarea', 'How to sum column A?')
    await page.click('input[value="excel"]')
    await page.click('button:has-text("Generate")')

    // Wait for result
    await expect(page.locator('text=/=SUM/i')).toBeVisible({ timeout: 10000 })

    // Click copy button (if exists)
    const copyButton = page.locator('button:has-text("Copy"), button[aria-label*="copy" i]')
    if (await copyButton.count() > 0) {
      await copyButton.click()

      // Verify clipboard content (may not work in all browsers)
      // This is a best-effort check
      const clipboardText = await page.evaluate(() => navigator.clipboard.readText())
      expect(clipboardText).toContain('=')
    }
  })
})

test.describe('Rate Limiting', () => {
  test('should show rate limit message after limit', async ({ page }) => {
    // This test assumes guest user limit is 3
    // Generate 4 formulas quickly
    for (let i = 0; i < 4; i++) {
      await page.goto('/')
      await page.fill('textarea', `Test formula ${i}`)
      await page.click('input[value="excel"]')
      await page.click('button:has-text("Generate")')

      // Wait a bit between requests
      await page.waitForTimeout(1000)
    }

    // Last request should show rate limit
    await expect(
      page.locator('text=/rate limit|limit reached/i')
    ).toBeVisible({ timeout: 5000 })
  })
})

test.describe('Authentication Flow', () => {
  test('should show login option for guest users', async ({ page }) => {
    await page.goto('/')

    // Should see sign in button or link
    await expect(
      page.locator('text=/sign in|login/i')
    ).toBeVisible({ timeout: 2000 })
  })

  // Note: Full auth flow testing would require:
  // - Mocking Supabase auth
  // - Or using test credentials
  // - Or setting up test environment
})


