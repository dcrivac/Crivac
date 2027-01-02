import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { apps } from '../../src/data/apps'

const site = 'https://crivac.com'
const dist = join(import.meta.dirname, '../../dist')

// Written out, so a page that drops off the site can't drop out of the tests with it.
const addresses = [
  '/',
  '/apps/clipso',
  '/apps/quickroute',
  '/apps/blackjack',
  '/apps/yard-picker-pro',
  '/apps/pdftoexcel-pro',
  '/how-i-build',
  '/about',
  '/contact',
  '/privacy',
  '/quickroute/privacy',
]
// Kept as it is, outside the shared layout, because the app stores link to it.
const storePolicy = '/quickroute/privacy'
const updateAddresses =
  'If you added or removed a page on purpose, make `addresses` at the top of tests/e2e/site.spec.ts match'
const shared = addresses.filter((address) => address !== storePolicy)

const builtFile = (address: string) =>
  join(dist, address === '/' ? 'index.html' : `${address.slice(1)}.html`)
const shareImage = (address: string) =>
  `/share/${address.startsWith('/apps/') ? address.slice('/apps/'.length) : 'studio'}.png`

// Only what a test needs is read out, so a failure never prints a page with the form key in it.
const head = (page: Page, file: string) =>
  page.evaluate(
    (html) => {
      const document = new DOMParser().parseFromString(html, 'text/html')
      const all = (selector: string, attribute?: string) =>
        [...document.querySelectorAll(selector)].map((element) =>
          attribute ? element.getAttribute(attribute) : element.textContent
        )
      const meta = (name: string) =>
        all(`meta[property="${name}"], meta[name="${name}"]`, 'content')
      return {
        title: all('head > title'),
        description: meta('description'),
        canonical: all('link[rel="canonical"]', 'href'),
        robots: meta('robots'),
        ogTitle: meta('og:title'),
        ogDescription: meta('og:description'),
        ogUrl: meta('og:url'),
        ogImage: meta('og:image'),
        ogImageWidth: meta('og:image:width'),
        ogImageHeight: meta('og:image:height'),
        ogImageAlt: meta('og:image:alt'),
        twitterCard: meta('twitter:card'),
        twitterTitle: meta('twitter:title'),
        twitterDescription: meta('twitter:description'),
        twitterImage: meta('twitter:image'),
        twitterImageAlt: meta('twitter:image:alt'),
        everyTag: [...all('head > title'), ...all('head meta', 'content')].join('\n'),
      }
    },
    readFileSync(file, 'utf8')
  )

test.describe('the sitemap', () => {
  test('lists exactly the site addresses, with no made-up dates', async ({ request }) => {
    const response = await request.get('/sitemap.xml', { maxRedirects: 0 })
    expect(response.status()).toBe(200)
    expect(response.headers()['content-type']).toContain('xml')
    const xml = await response.text()
    const listed = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map((match) => match[1])
    expect(listed.sort(), updateAddresses).toEqual(
      addresses.map((address) => `${site}${address}`).sort()
    )
    expect(xml).not.toMatch(/lastmod|changefreq|priority/)
  })

  test('covers every built page but the not-found one', () => {
    const built = readdirSync(dist, { recursive: true, encoding: 'utf8' }).filter((file) =>
      file.endsWith('.html')
    )
    expect(built.map((file) => join(dist, file)).sort(), updateAddresses).toEqual(
      [...addresses.map(builtFile), join(dist, '404.html')].sort()
    )
  })

  for (const address of addresses) {
    test(`${address} answers 200 without a redirect`, async ({ request }) => {
      expect((await request.get(address, { maxRedirects: 0 })).status()).toBe(200)
    })
  }
})

test.describe('search and share tags', () => {
  test('every page has its own title and description', async ({ page }) => {
    const heads = []
    for (const address of addresses) heads.push(await head(page, builtFile(address)))
    for (const key of ['title', 'description'] as const) {
      const values = heads.flatMap((tags) => tags[key])
      expect(values).toHaveLength(addresses.length)
      expect(new Set(values).size).toBe(addresses.length)
    }
  })

  for (const address of addresses) {
    test(`${address} has one canonical, its own address, and may be indexed`, async ({ page }) => {
      const tags = await head(page, builtFile(address))
      expect(tags.title).toHaveLength(1)
      expect(tags.description).toHaveLength(1)
      expect(tags.canonical).toEqual([`${site}${address}`])
      expect(tags.robots.join()).not.toContain('noindex')
    })
  }

  for (const address of shared) {
    test(`${address} has share tags with full addresses`, async ({ page }) => {
      const tags = await head(page, builtFile(address))
      expect(tags.ogTitle).toEqual(tags.title)
      expect(tags.twitterTitle).toEqual(tags.title)
      expect(tags.ogDescription).toEqual(tags.description)
      expect(tags.twitterDescription).toEqual(tags.description)
      expect(tags.ogUrl).toEqual(tags.canonical)
      expect(tags.ogImage).toEqual([`${site}${shareImage(address)}`])
      expect(tags.twitterImage).toEqual(tags.ogImage)
      expect(tags.twitterCard).toEqual(['summary_large_image'])
      expect(tags.ogImageWidth).toEqual(['1200'])
      expect(tags.ogImageHeight).toEqual(['630'])
      expect(tags.ogImageAlt).toEqual([expect.stringMatching(/\S/)])
      expect(tags.twitterImageAlt).toEqual(tags.ogImageAlt)
      expect(tags.everyTag).not.toMatch(/@|mailto:/)
    })
  }

  for (const app of apps) {
    test(`/apps/${app.slug} describes its share picture`, async ({ page }) => {
      const picture = app.card ?? app.images[0]
      const [alt] = (await head(page, builtFile(`/apps/${app.slug}`))).ogImageAlt
      for (const text of [app.name, app.tagline, picture.alt, picture.caption ?? '']) {
        expect(alt).toContain(text)
      }
    })
  }

  test('the home title says what the studio makes', async ({ page }) => {
    const { title } = await head(page, builtFile('/'))
    expect(title).toEqual(['Crivac Creations | Apps and Games Built With Claude'])
  })

  test('the about page carries the name people search for', async ({ page }) => {
    const { title, description } = await head(page, builtFile('/about'))
    expect(title[0]).toContain('David Crivac')
    expect(description[0]).toContain('David Crivac')
  })

  test('the not-found page may not be indexed', async ({ page, request }) => {
    const tags = await head(page, join(dist, '404.html'))
    expect(tags.robots).toEqual(['noindex'])
    // A page that must not be indexed has no address of its own to give.
    expect(tags.canonical).toEqual([])
    expect(tags.ogUrl).toEqual([])
    const response = await request.get('/no-such-page', { maxRedirects: 0 })
    expect(response.status()).toBe(404)
    expect((await response.text()).includes('<meta name="robots" content="noindex">')).toBe(true)
  })

  test('robots.txt allows everything and names the sitemap', async ({ request }) => {
    const text = await (await request.get('/robots.txt')).text()
    expect(text).toMatch(/^User-agent: \*\nAllow: \/\nDisallow:\n/m)
    expect(text).toContain(`Sitemap: ${site}/sitemap.xml`)
    expect(text).not.toContain('portfolio')
  })
})

test.describe('share images', () => {
  for (const name of ['studio', ...apps.map((app) => app.slug)]) {
    test(`${name}.png is 1200 by 630 and under 300 KB`, async ({ request }) => {
      const file = join(dist, 'share', `${name}.png`)
      expect(existsSync(file)).toBe(true)
      const bytes = readFileSync(file)
      // A PNG states its size at the start of its first chunk.
      expect([bytes.readUInt32BE(16), bytes.readUInt32BE(20)]).toEqual([1200, 630])
      expect(statSync(file).size).toBeLessThan(300_000)
      const response = await request.get(`/share/${name}.png`, { maxRedirects: 0 })
      expect(response.status()).toBe(200)
      expect(response.headers()['content-type']).toBe('image/png')
    })
  }
})

// How visible an element is once its ancestors' opacity is counted in.
const faded = (page: Page) =>
  page.locator('main :is(h1, h2, p)').evaluateAll((elements) =>
    elements
      .filter((element) => {
        for (let node: Element | null = element; node; node = node.parentElement) {
          if (getComputedStyle(node).opacity !== '1') return true
        }
        return false
      })
      .map((element) => element.textContent)
  )

for (const address of shared) {
  test.describe(`${address} as a whole`, () => {
    test('has no serious accessibility problem', async ({ page }) => {
      // With Reduce Motion on nothing is waiting to slide in, so all of it gets checked.
      await page.emulateMedia({ reducedMotion: 'reduce' })
      await page.goto(address)
      await page.waitForLoadState('networkidle')
      for (const width of [320, 1280]) {
        await page.setViewportSize({ width, height: 900 })
        const { violations } = await new AxeBuilder({ page }).analyze()
        const serious = violations
          .filter(({ impact }) => impact === 'serious' || impact === 'critical')
          .map(({ id, nodes }) => `${id}: ${nodes.map((node) => node.target.join(' ')).join(', ')}`)
        expect(serious, `${width}px`).toEqual([])
      }
    })

    test('does not scroll sideways', async ({ page }) => {
      for (const width of [320, 768, 1280]) {
        await page.setViewportSize({ width, height: 900 })
        await page.goto(address)
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth - document.documentElement.clientWidth
        )
        expect(overflow, `${width}px`).toBe(0)
      }
    })

    test('has only links that work', async ({ page, request }) => {
      await page.goto(address)
      const hrefs = await page
        .locator('a[href]')
        .evaluateAll((links) => links.map((link) => link.getAttribute('href')!))
      // Resolved first, so a full address to this site is checked too. Other sites are left out
      // so the tests do not depend on the network.
      const own = new Map(
        hrefs
          .map((href) => [href, new URL(href, `${site}${address}`)] as const)
          .filter(([, target]) => target.origin === site)
      )
      expect(own.size).toBeGreaterThan(0)
      for (const [href, target] of own) {
        const response = await request.get(target.pathname + target.search, { maxRedirects: 0 })
        expect(response.status(), href).toBe(200)
        if (target.hash) {
          const found = (await response.text()).includes(`id="${target.hash.slice(1)}"`)
          expect(found, href).toBe(true)
        }
      }
    })

    test.describe('with JavaScript off', () => {
      test.use({ javaScriptEnabled: false })

      test('shows every heading and paragraph', async ({ page }) => {
        await page.goto(address)
        await expect(page.locator('main h1')).toBeVisible()
        expect(await faded(page)).toEqual([])
      })
    })

    test.describe('with Reduce Motion on', () => {
      test.use({ contextOptions: { reducedMotion: 'reduce' } })

      test('has nothing moving', async ({ page }) => {
        await page.goto(address)
        await expect(page.locator('astro-island[ssr]')).toHaveCount(0)
        await page.waitForTimeout(500)
        expect(await page.evaluate(() => document.getAnimations().length)).toBe(0)
      })
    })
  })
}
