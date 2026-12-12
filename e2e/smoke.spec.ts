import { expect, test } from '@playwright/test'

test('halaman awal menampilkan judul Brainwall', async ({ page }) => {
  await page.goto('/')
  await expect(page).toHaveTitle(/Brainwall/)
})
