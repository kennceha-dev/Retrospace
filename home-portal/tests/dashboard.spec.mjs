import { expect, test } from '@playwright/test'

for (const width of [320, 375, 768, 1440]) {
  test(`dashboard fits ${width}px and File Browser opens by keyboard`, async ({ page, context }) => {
    await page.setViewportSize({ width, height: 800 })
    await page.goto('/')
    const storage = page.getByRole('region', { name: 'Household files' })
    const account = page.getByRole('region', { name: 'Account' })
    const openFiles = storage.getByRole('link', { name: 'Open File Browser' })
    await expect(account.getByRole('button', { name: 'Sign out' })).toBeDisabled()
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)

    const storageBox = await storage.boundingBox()
    const accountBox = await account.boundingBox()
    if (width < 768) {
      expect(accountBox.y).toBeGreaterThanOrEqual(storageBox.y + storageBox.height)
    } else {
      expect(accountBox.x).toBeGreaterThanOrEqual(storageBox.x + storageBox.width)
    }
    for (const name of ['Skip to content', 'Storage', 'Account', 'Open File Browser']) {
      await page.keyboard.press('Tab')
      const link = page.getByRole('link', { name, exact: true })
      await expect(link).toBeFocused()
      await expect(link).toBeInViewport()
      await expect(link).toHaveCSS('outline-style', 'solid')
      const box = await link.boundingBox()
      expect(box.height).toBeGreaterThanOrEqual(44)
      expect(box.x).toBeGreaterThanOrEqual(0)
      expect(box.x + box.width).toBeLessThanOrEqual(width)
    }
    const destination = new URL('/files/', page.url()).href
    await expect(openFiles).toHaveAttribute('href', '/files/')
    await page.keyboard.press('Enter')
    await expect(page).toHaveURL(destination)
    expect(context.pages()).toHaveLength(1)
  })
}

test('account feedback stays separate from storage navigation', async ({ page }) => {
  await page.goto('/')
  const status = page.getByRole('status')
  await expect(status).toHaveText('Account details are unavailable.', { useInnerText: true })
  for (const [state, message] of [
    ['loading', 'Loading account details…'],
    ['error', 'Account details could not be loaded.'],
  ]) {
    await status.evaluate((element, value) => { element.dataset.accountState = value }, state)
    await expect(status).toHaveText(message, { useInnerText: true })
    await expect(page.getByRole('button', { name: 'Sign out' })).toBeDisabled()
    await expect(page.getByRole('link', { name: 'Open File Browser' })).toBeEnabled()
  }
})

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false })
  test('the NAS link still works', async ({ page }) => {
    await page.goto('/')
    const destination = new URL('/files/', page.url()).href
    await page.getByRole('link', { name: 'Open File Browser' }).click()
    await expect(page).toHaveURL(destination)
  })
})
