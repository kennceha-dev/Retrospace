import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

for (const width of [320, 1440]) {
  test(`accessible dashboard and expanded install guide at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 })
    await page.goto('/')
    for (const expanded of [false, true]) {
      if (expanded) await page.getByText('Add to home screen', { exact: true }).click()
      const { violations } = await new AxeBuilder({ page }).analyze()
      expect(violations.map(({ id, nodes }) => ({ id, elements: nodes.map(node => node.target) }))).toEqual([])
    }
  })
}

test('skip link and install guide work by keyboard with reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  await page.keyboard.press('Tab')
  await expect(page.getByRole('link', { name: 'Skip to content' })).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page.getByRole('main')).toBeFocused()
  await page.keyboard.press('Tab')
  await expect(page.getByRole('link', { name: 'Open File Browser' })).toBeFocused()
  await page.keyboard.press('Tab')
  const summary = page.locator('summary')
  await expect(summary).toBeFocused()
  await expect(summary).toHaveCSS('outline-style', 'solid')
  await page.keyboard.press('Space')
  await expect(page.getByText('iPhone · Safari')).toBeVisible()
  expect(await page.evaluate(() => document.getAnimations().length)).toBe(0)
  await page.keyboard.press('Enter')
  await expect(page.getByText('iPhone · Safari')).toBeHidden()
  await expect(summary).toBeFocused()
})

test('dashboard uses same-origin resources and leaves browser storage empty', async ({ page, context, baseURL }) => {
  const externalOrigins = []
  await context.route('**/*', route => {
    const origin = new URL(route.request().url()).origin
    if (origin === new URL(baseURL).origin) return route.continue()
    externalOrigins.push(origin)
    return route.abort()
  })
  await page.goto('/')
  await page.locator('summary').click()
  expect(externalOrigins).toEqual([])
  expect(await page.evaluate(() => ({
    local: localStorage.length,
    session: sessionStorage.length,
  }))).toEqual({ local: 0, session: 0 })
  expect(await context.cookies()).toEqual([])
})
