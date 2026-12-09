import { expect, test } from '@playwright/test'

test('Chromium reads the built manifest and decodes the home-screen icons', async ({ page }) => {
  await page.goto('/')
  const link = page.locator('link[rel="manifest"]')
  await expect(link).toHaveAttribute('crossorigin', 'use-credentials')
  const session = await page.context().newCDPSession(page)
  const { url, data, errors } = await session.send('Page.getAppManifest')
  expect(url).toBe(new URL(await link.getAttribute('href'), page.url()).href)
  expect(errors).toEqual([])
  const manifest = JSON.parse(data)
  expect(manifest).toMatchObject({
    name: 'Retrospace Home Portal', short_name: 'Retrospace',
    id: '/', start_url: '/', scope: '/', display: 'standalone',
    icons: expect.arrayContaining([
      expect.objectContaining({ sizes: '192x192', purpose: 'any' }),
      expect.objectContaining({ sizes: '512x512', purpose: 'any' }),
      expect.objectContaining({ sizes: '512x512', purpose: 'maskable' }),
    ]),
  })
  await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute('content', manifest.theme_color)
  const appleIcon = await page.locator('link[rel="apple-touch-icon"]').getAttribute('href')
  for (const icon of [...manifest.icons, { src: appleIcon, sizes: '180x180' }]) {
    const asset = new URL(icon.src, url)
    expect(asset.origin).toBe(new URL(page.url()).origin)
    const size = await page.evaluate(async (src) => {
      const image = new Image()
      image.src = src
      await image.decode()
      return `${image.naturalWidth}x${image.naturalHeight}`
    }, asset.href)
    expect(size).toBe(icon.sizes)
  }
  expect(await page.evaluate(async () => (await navigator.serviceWorker.getRegistrations()).length)).toBe(0)
  expect(await page.evaluate(() => caches.keys())).toEqual([])
})

test.describe('mobile installation guidance', () => {
  test.use({ isMobile: true, hasTouch: true, viewport: { width: 320, height: 640 } })
  test('the guide opens by touch and fits the narrow viewport', async ({ page }) => {
    await page.goto('/')
    const summary = page.locator('summary', { hasText: 'Add to home screen' })
    const target = await summary.boundingBox()
    expect(target.height).toBeGreaterThanOrEqual(44)
    expect(target.width).toBeGreaterThanOrEqual(44)
    await summary.tap()
    await expect(page.getByText('Android · Chrome')).toBeVisible()
    await expect(page.getByText('iPhone · Safari')).toBeVisible()
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320)
    await summary.tap()
    await expect(page.getByText('Android · Chrome')).toBeHidden()
  })
})
