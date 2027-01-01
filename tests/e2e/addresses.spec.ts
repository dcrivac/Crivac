import { expect, test } from '@playwright/test'
import { readdirSync } from 'node:fs'
import { join } from 'node:path'

const cases: [path: string, status: number, location?: string][] = [
  ['/', 200],
  ['/quickroute/privacy', 200],
  ['/quickroute/privacy.html', 307, '/quickroute/privacy'],
  ['/yp2.html', 301, 'https://yardpicker.crivac.com/yp2.html'],
  ['/apps', 302, '/#apps'],
  ['/apps/', 302, '/#apps'],
  ['/projects/clipso.webp', 200],
  ['/robots.txt', 200],
  ['/no-such-page', 404],
  ['/ebay-deletion.php', 400],
]

for (const [path, status, location] of cases) {
  test(`GET ${path} returns ${status}`, async ({ request }) => {
    const response = await request.get(path, { maxRedirects: 0 })
    expect(response.status()).toBe(status)
    if (location) expect(response.headers()['location']).toBe(location)
  })
}

test('POST /ebay-deletion.php returns 204', async ({ request }) => {
  const response = await request.post('/ebay-deletion.php', { data: {}, maxRedirects: 0 })
  expect(response.status()).toBe(204)
})

test('the 404 page says the page does not exist', async ({ request }) => {
  const response = await request.get('/no-such-page', { maxRedirects: 0 })
  expect(await response.text()).toContain("This page doesn't exist")
})

test('/apps opens the app list on the home page', async ({ page }) => {
  await page.goto('/apps')
  await expect(page).toHaveURL('/#apps')
  await expect(page.locator('#apps')).toBeInViewport()
})

test('browsers keep hashed files for a year, and check everything else', async ({ request }) => {
  const caching = async (path: string) => {
    const response = await request.get(path, { maxRedirects: 0 })
    expect(response.status(), path).toBe(200)
    return response.headers()['cache-control']
  }
  const hashed = readdirSync(join(import.meta.dirname, '../../dist/_astro'))
  expect(hashed.length).toBeGreaterThan(0)
  for (const file of hashed) {
    // The name has to change with the content, or a visitor could be left with an old file.
    expect(file).toMatch(/[.-][\w-]{8}\.\w+$/)
    expect(await caching(`/_astro/${file}`)).toBe('public, max-age=31536000, immutable')
  }
  for (const path of ['/', '/apps/clipso', '/projects/clipso/card.webp', '/share/studio.png']) {
    expect(await caching(path), path).toBe('public, max-age=0, must-revalidate')
  }
})
