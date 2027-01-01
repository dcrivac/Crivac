import { expect, test, type Locator, type Page } from '@playwright/test'
import { apps, type StudioApp } from '../../src/data/apps'

const appPath = (app: StudioApp) => `/apps/${app.slug}`
const leadApp = apps.find((app) => app.placement === 'lead')!
// A second card that lifts under the cursor, as the lead one does.
const otherApp = apps.find((app) => app.placement === 'featured') ?? leadApp
const notifyApp = apps.find((app) => app.action.kind === 'notify')
const storyPaths = ['/how-i-build', '/about']
const gradient = (page: Page) => page.locator('[data-variant="gradient"]')
const card = (page: Page, app: StudioApp) =>
  page.locator('[data-slot="card"]', { has: page.getByRole('link', { name: app.name }) })

async function scrollThrough(page: Page) {
  const blocks = page.locator('[data-reveal]')
  for (const block of await blocks.all()) await block.scrollIntoViewIfNeeded()
  await expect(page.locator('[data-reveal]:not([data-shown])')).toHaveCount(0)
}

const opacities = (page: Page) =>
  page
    .locator('[data-reveal]')
    .evaluateAll((blocks) => blocks.map((block) => getComputedStyle(block).opacity))

// Paints each ground, then the text, the way the browser does, and reads the pixels back.
const contrast = (text: Locator) =>
  text.evaluate((element) => {
    const context = document.createElement('canvas').getContext('2d', { willReadFrequently: true })!
    const paint = (color: string) => {
      context.fillStyle = color
      context.fillRect(0, 0, 1, 1)
      const [r, g, b] = [...context.getImageData(0, 0, 1, 1).data].map((value) => {
        const channel = value / 255
        return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4
      })
      return 0.2126 * r + 0.7152 * g + 0.0722 * b
    }
    const grounds: string[] = []
    for (let node: Element | null = element; node; node = node.parentElement) {
      grounds.unshift(getComputedStyle(node).backgroundColor)
    }
    let ground = 0
    for (const color of grounds) ground = paint(color)
    const ink = paint(getComputedStyle(element).color)
    return (Math.max(ground, ink) + 0.05) / (Math.min(ground, ink) + 0.05)
  })

test.describe('the home page', () => {
  test('has the studio name and its sections in order', async ({ page }) => {
    await page.goto('/')
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Crivac Creations')
    // A section for a kind of app is there only while there is such an app.
    const has = (placement: StudioApp['placement']) =>
      apps.some((app) => app.placement === placement)
    const sections = [
      ...(has('featured') ? ['In the Works'] : []),
      ...(has('compact') ? ['More from the Studio'] : []),
      'How I Build',
    ]
    const headings = await page.getByRole('main').getByRole('heading', { level: 2 }).allInnerTexts()
    expect(headings).toEqual([leadApp.name, ...sections])
  })

  test('takes turns with gray and black grounds under the hero', async ({ page }) => {
    await page.goto('/')
    const gray = await page
      .locator('main > section')
      .evaluateAll((sections) =>
        sections.map((section) => section.classList.contains('bg-gray-900'))
      )
    expect(gray.length).toBeGreaterThan(1)
    expect(gray).toEqual(gray.map((_, index) => index % 2 === 0))
  })

  test('shows every app in order, with its status and a link to its page', async ({ page }) => {
    await page.goto('/')
    const cards = page.locator('#apps, #apps ~ section').locator('[data-slot="card"]')
    await expect(cards).toHaveCount(apps.length)
    for (const [index, app] of apps.entries()) {
      const links = cards.nth(index).getByRole('link')
      await expect(links).toHaveCount(1)
      await expect(links).toHaveText(app.name)
      await expect(links).toHaveAttribute('href', appPath(app))
      await expect(cards.nth(index).getByText(app.status, { exact: true })).toBeVisible()
      await expect(cards.nth(index).getByText(app.tagline, { exact: true })).toBeVisible()
    }
  })

  test('opens an app from anywhere on its card', async ({ page }) => {
    await page.goto('/')
    const other = card(page, otherApp)
    await other.scrollIntoViewIfNeeded()
    await other.click({ position: { x: 40, y: 40 } })
    await expect(page).toHaveURL(appPath(otherApp))
  })

  for (const width of [320, 1280]) {
    test(`says under the picture that sample data is sample data at ${width}px`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 900 })
      await page.goto('/')
      for (const app of apps) {
        // A card without a wide picture of its own shows the app's first picture.
        const expected = (app.card ?? app.images[0])?.caption
        const caption = card(page, app).getByText('Sample data')
        await expect(caption).toHaveCount(expected ? 1 : 0)
        if (!expected) continue
        await expect(caption).toHaveText(expected)
        // Measured in one go, so a card still sliding in can't come between the two.
        const gap = await caption.evaluate((label) => {
          const frame = label.closest('[data-picture]')!.querySelector('img')!.parentElement!
          return label.getBoundingClientRect().top - frame.getBoundingClientRect().bottom
        })
        expect(gap, app.name).toBeGreaterThan(-0.5)
        expect(gap, app.name).toBeLessThan(1)
      }
    })
  }

  test('lists at most three technologies on a card', async ({ page }) => {
    await page.goto('/')
    for (const app of apps) {
      const shown = await card(page, app).locator('[data-chip]').allInnerTexts()
      expect(shown).toEqual(app.technologies?.slice(0, 3) ?? [])
    }
  })

  test('dims card pictures a little, and not at all under the cursor', async ({ page }) => {
    await page.goto('/')
    for (const app of apps) {
      const scrim = card(page, app).locator('[data-scrim]')
      const alpha = () =>
        scrim.evaluate((element) => {
          const context = document.createElement('canvas').getContext('2d')!
          context.fillStyle = getComputedStyle(element).backgroundColor
          context.fillRect(0, 0, 1, 1)
          return context.getImageData(0, 0, 1, 1).data[3] / 255
        })
      await page.mouse.move(0, 0)
      await expect.poll(alpha, app.name).toBeCloseTo(0.1, 1)
      expect(await alpha(), app.name).toBeGreaterThan(0.05)
      await card(page, app).hover()
      await expect.poll(alpha, app.name).toBe(0)
    }
  })

  test('zooms card pictures 3% under the cursor', async ({ page }) => {
    await page.goto('/')
    for (const app of apps) {
      const picture = card(page, app).locator('[data-picture] img')
      await expect(picture).toHaveCSS('scale', 'none')
      await card(page, app).hover()
      await expect(picture).toHaveCSS('scale', '1.03')
    }
  })

  // 767 to 1024 covers both sides of each width where the cards change columns.
  for (const width of [320, 600, 640, 767, 768, 1023, 1024, 1280]) {
    test(`shows the full width of card pictures at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 })
      await page.goto('/')
      for (const app of apps) {
        const [shown, full] = await card(page, app)
          .locator('img')
          .evaluate((image: HTMLImageElement) => [
            image.clientWidth / image.clientHeight,
            Number(image.getAttribute('width')) / Number(image.getAttribute('height')),
          ])
        expect(shown, app.name).toBeGreaterThan(full - 0.05)
        // Only the featured cards, once side by side, cut a little off the height.
        if (app.placement !== 'featured' || width < 1024) {
          expect(shown, app.name).toBeLessThan(full + 0.15)
        }
      }
    })
  }

  test('links to GitHub, email, the apps and How I Build', async ({ page }) => {
    await page.goto('/')
    const main = page.getByRole('main')
    const link = (name: string) => main.getByRole('link', { name, exact: true })
    await expect(link('GitHub')).toHaveAttribute('href', 'https://github.com/dcrivac')
    await expect(link('Email')).toHaveAttribute('href', 'mailto:admin@crivac.com')
    await expect(main.locator('a[href="/how-i-build"]')).toBeVisible()
    // It never stops moving, so a mouse click would wait for it forever.
    await link('Scroll to the apps').press('Enter')
    await expect(page).toHaveURL('/#apps')
    await expect(page.locator('#apps')).toBeInViewport()
  })

  test('keeps the hero introduction to three lines', async ({ page }) => {
    await page.goto('/')
    const lines = await page.getByText('I build each app').evaluate((lead) => {
      const range = document.createRange()
      range.selectNodeContents(lead)
      return new Set([...range.getClientRects()].map((line) => Math.round(line.top))).size
    })
    expect(lines).toBeLessThanOrEqual(3)
  })

  test('hides the scroll arrow on a very short screen', async ({ page }) => {
    await page.setViewportSize({ width: 800, height: 480 })
    await page.goto('/')
    await expect(page.locator('a[href="#apps"]')).toBeHidden()
  })
})

for (const app of apps) {
  test.describe(appPath(app), () => {
    test('introduces the app', async ({ page }) => {
      const response = await page.goto(appPath(app))
      expect(response?.status()).toBe(200)
      await expect(page).toHaveTitle(`${app.name} | Crivac Creations`)
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(app.name)
      const main = page.getByRole('main')
      await expect(main.getByText(app.status, { exact: true })).toBeVisible()
      await expect(main.getByText(app.tagline, { exact: true })).toBeVisible()
      await expect(main.getByRole('link', { name: 'Apps', exact: true })).toHaveAttribute(
        'href',
        '/#apps'
      )
      for (const text of [...app.points, app.how, app.claude]) {
        await expect(main.getByText(text, { exact: true })).toBeVisible()
      }
      await expect(main.locator('a[href="/how-i-build"]')).toBeVisible()
    })

    test('has one gradient button, for its main action', async ({ page }) => {
      await page.goto(appPath(app))
      await expect(gradient(page)).toHaveCount(1)
      if (app.action.kind === 'link') {
        await expect(gradient(page)).toHaveText(app.action.label)
        await expect(gradient(page)).toHaveAttribute('href', app.action.href)
        await expect(page.locator('form')).toHaveCount(0)
      } else {
        await expect(gradient(page)).toHaveText("Email Me When It's Ready")
        await expect(gradient(page)).toHaveAttribute('href', '#notify')
        await expect(page.locator('#notify form')).toHaveCount(1)
      }
    })

    test('lists only the details it has', async ({ page }) => {
      await page.goto(appPath(app))
      const labels = [
        app.price && 'Price',
        app.privacyUrl && 'Privacy',
        'Support',
        app.sourceUrl && 'Source',
      ].filter(Boolean)
      await expect(page.locator('dt')).toHaveText(labels as string[])
      const details = page.locator('dl')
      await expect(details.locator('a[href^="/contact"]')).toHaveAttribute(
        'href',
        `/contact?subject=${encodeURIComponent(app.name)}`
      )
      for (const href of [app.privacyUrl, app.sourceUrl]) {
        if (href) await expect(details.locator(`a[href="${href}"]`)).toBeVisible()
      }
    })

    test('shows its pictures with their captions', async ({ page }) => {
      await page.goto(appPath(app))
      await expect(page.locator('main figure')).toHaveCount(app.images.length)
      const captions = app.images.flatMap(({ caption }) => caption ?? [])
      await expect(page.locator('main figcaption')).toHaveText(captions)
    })

    test('opens each picture at its full size', async ({ page, request }) => {
      await page.goto(appPath(app))
      for (const image of app.images) {
        const link = page.getByRole('link', { name: `View Full Size: ${image.name}`, exact: true })
        await expect(link).toHaveText('View Full Size')
        await expect(link).toHaveAttribute('href', image.src)
        expect((await request.get(image.src)).headers()['content-type']).toBe('image/webp')
      }
      for (const figure of await page.locator('main figure').all()) {
        const link = figure.getByRole('link')
        await link.focus()
        await page.keyboard.press('Shift+Tab')
        await page.keyboard.press('Tab')
        await expect(link).toBeFocused()
        const [style, width, height] = await link.evaluate((element) => {
          const cover = getComputedStyle(element, '::after')
          return [cover.outlineStyle, cover.outlineWidth, parseFloat(cover.height)]
        })
        expect([style, width]).toEqual(['solid', '3px'])
        expect(height).toBeCloseTo((await figure.boundingBox())!.height, 0)
      }
    })
  })
}

test.describe('app pictures that share a row', () => {
  const sizes = (page: Page) =>
    page.locator('main figure img').evaluateAll((images) =>
      images.map((image) => {
        const row = image.closest('figure')!.parentElement!.parentElement!
        const { paddingLeft, paddingRight } = getComputedStyle(row)
        const box = image.getBoundingClientRect()
        return {
          width: box.width,
          height: box.height,
          full: row.clientWidth - parseFloat(paddingLeft) - parseFloat(paddingRight),
        }
      })
    )

  for (const width of [600, 700, 767]) {
    test(`use the full width at ${width}px unless they are tall`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 })
      await page.goto('/apps/yard-picker-pro')
      const yardPictures = await sizes(page)
      expect(yardPictures).toHaveLength(2)
      for (const picture of yardPictures) {
        expect(picture.width).toBeCloseTo(picture.full, 0)
      }
      await page.goto('/apps/clipso')
      const clipsoPictures = await sizes(page)
      expect(clipsoPictures).toHaveLength(3)
      for (const picture of clipsoPictures) {
        // 24rem at the 14px root size.
        expect(picture.width).toBeCloseTo(336, 0)
      }
    })
  }

  for (const width of [768, 1280]) {
    test(`are the same height side by side at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 })
      await page.goto('/apps/yard-picker-pro')
      const pictures = await sizes(page)
      expect(pictures).toHaveLength(2)
      const [first, second] = pictures
      expect(first.height).toBeCloseTo(second.height, 0)
    })
  }
})

test('headings on black have the purple rule, and those on gray the emerald one', async ({
  page,
}) => {
  // One app page, the one with the sign-up form while there is one.
  const appPage = appPath(notifyApp ?? leadApp)
  for (const path of ['/', appPage, '/contact', '/privacy', ...storyPaths]) {
    await page.goto(path)
    const accents = await page
      .locator('[data-accent]')
      .evaluateAll((rules) =>
        rules.map((rule) => [
          rule.getAttribute('data-accent'),
          rule.closest('.bg-gray-900') ? 'emerald' : 'purple',
        ])
      )
    expect(accents.length).toBeGreaterThan(0)
    for (const [shown, expected] of accents) expect(shown, path).toBe(expected)
  }
})

test('an app address with a trailing slash goes to the page', async ({ page, request }) => {
  const response = await request.get('/apps/clipso/', { maxRedirects: 0 })
  expect(response.status()).toBe(307)
  expect(response.headers()['location']).toBe('/apps/clipso')
  await page.goto('/apps/clipso/')
  await expect(page).toHaveURL('/apps/clipso')
})

for (const path of ['/', ...apps.map(appPath)]) {
  test(`${path} pictures load at their true size without moving the page`, async ({ page }) => {
    await page.addInitScript(() => {
      const shifts: number[] = []
      Object.assign(window, { shifts })
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          shifts.push((entry as PerformanceEntry & { value: number }).value)
        }
      }).observe({ type: 'layout-shift', buffered: true })
    })
    await page.goto(path)
    await scrollThrough(page)
    for (const picture of await page.locator('img').all()) {
      await picture.scrollIntoViewIfNeeded()
      const size = () =>
        picture.evaluate((img: HTMLImageElement) => [img.naturalWidth, img.naturalHeight])
      const stated = ['width', 'height'].map((name) => picture.getAttribute(name))
      await expect.poll(size).toEqual((await Promise.all(stated)).map(Number))
      await expect(picture).toHaveAttribute('alt', /\S/)
      const top = await picture.evaluate((img) => img.getBoundingClientRect().top + window.scrollY)
      if (top > page.viewportSize()!.height) {
        await expect(picture).toHaveAttribute('loading', 'lazy')
      }
    }
    const shifts = await page.evaluate(() => (window as unknown as { shifts: number[] }).shifts)
    expect(shifts.reduce((sum, value) => sum + value, 0)).toBeLessThan(0.01)
  })

  test(`${path} badges and chips can be read`, async ({ page }) => {
    await page.goto(path)
    const labels = await page.locator('[data-status], [data-chip]').all()
    expect(labels.length).toBeGreaterThan(0)
    for (const label of labels) {
      const ratio = await contrast(label)
      const name = `${path} ${await label.innerText()}`
      test.info().annotations.push({ type: 'contrast', description: `${name} ${ratio.toFixed(2)}` })
      expect(ratio, name).toBeGreaterThanOrEqual(4.5)
    }
  })
}

test.describe('blocks that slide in', () => {
  test('wait for the scroll, then show', async ({ page }) => {
    await page.goto('/')
    const last = page.locator('[data-reveal]').last()
    const opacity = () => last.evaluate((block) => getComputedStyle(block).opacity)
    await expect.poll(opacity).toBe('0')
    await last.scrollIntoViewIfNeeded()
    await expect.poll(opacity).toBe('1')
  })

  test.describe('with JavaScript off', () => {
    test.use({ javaScriptEnabled: false })

    for (const path of ['/', ...apps.map(appPath), ...storyPaths]) {
      test(`${path} can be read`, async ({ page }) => {
        await page.goto(path)
        const shown = await opacities(page)
        expect(shown.length).toBeGreaterThan(0)
        expect(new Set(shown)).toEqual(new Set(['1']))
      })
    }
  })
})

test('keyboard focus outlines the whole card', async ({ page }) => {
  await page.goto('/')
  const link = page.getByRole('link', { name: otherApp.name, exact: true })
  await link.focus()
  await page.keyboard.press('Shift+Tab')
  await page.keyboard.press('Tab')
  await expect(link).toBeFocused()
  const outline = await link.evaluate((element) => {
    const cover = getComputedStyle(element, '::after')
    return [cover.outlineStyle, cover.outlineWidth, parseFloat(cover.width)]
  })
  const { width } = (await card(page, otherApp).boundingBox())!
  expect(outline.slice(0, 2)).toEqual(['solid', '3px'])
  expect(Math.abs((outline[2] as number) - width)).toBeLessThan(3)
})

test.describe('a card under the cursor', () => {
  const settle = async (page: Page, app = otherApp) => {
    await page.goto('/')
    const target = card(page, app)
    await target.scrollIntoViewIfNeeded()
    await expect.poll(async () => new Set(await opacities(page)).has('1')).toBe(true)
    await page.waitForTimeout(1200)
    return target
  }
  const lift = async (page: Page) => {
    const target = await settle(page)
    const top = async () => (await target.boundingBox())!.y
    const before = await top()
    await target.hover()
    await page.waitForTimeout(800)
    return before - (await top())
  }

  for (const app of new Set([leadApp, otherApp])) {
    test(`${app.name} stays up, and opens, with the cursor on its bottom edge`, async ({
      page,
    }) => {
      const target = await settle(page, app)
      const { x, y, width, height } = (await target.boundingBox())!
      const nudge = (step: number) => page.mouse.move(x + width / 2 + (step % 2), y + height - 3)
      await nudge(0)
      await page.waitForTimeout(800)
      // The browser looks again at what is under the cursor when the cursor moves.
      const tops: number[] = []
      for (let step = 1; step <= 30; step++) {
        await nudge(step)
        await page.waitForTimeout(30)
        tops.push((await target.boundingBox())!.y)
      }
      for (const top of tops) expect(top).toBeCloseTo(y - 8, 0)
      await page.mouse.click(x + width / 2, y + height - 3)
      await expect(page).toHaveURL(appPath(app))
    })
  }

  test('lifts', async ({ page }) => {
    expect(await lift(page)).toBeCloseTo(8, 0)
  })

  test.describe('with Reduce Motion on', () => {
    test.use({ contextOptions: { reducedMotion: 'reduce' } })

    test('stays still', async ({ page }) => {
      expect(await lift(page)).toBe(0)
    })
  })
})

test('QuickRoute never promises the fastest route', async ({ request }) => {
  for (const path of ['/', '/apps/quickroute']) {
    expect(await (await request.get(path)).text(), path).not.toMatch(/fastest/i)
  }
})

test('Velvet 21 is described as free play only', async ({ page }) => {
  await page.goto('/apps/blackjack')
  expect(await page.getByRole('main').innerText()).not.toMatch(
    /\bcoins?\b|\bstore\b|redeem|redemption|sweep|cash|prize/i
  )
})

test.describe('on a 320px phone', () => {
  test.use({ viewport: { width: 320, height: 568 } })

  for (const app of apps) {
    test(`${appPath(app)} does not scroll sideways`, async ({ page }) => {
      await page.goto(appPath(app))
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth
      )
      expect(overflow).toBe(0)
    })
  }

  for (const path of storyPaths) {
    test(`${path} does not scroll sideways`, async ({ page }) => {
      await page.goto(path)
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth
      )
      expect(overflow).toBe(0)
    })
  }

  test('the scroll arrow stays clear of the hero buttons', async ({ page }) => {
    await page.goto('/')
    const arrow = (await page.locator('a[href="#apps"]').boundingBox())!
    const email = (await page.getByRole('link', { name: 'Email', exact: true }).boundingBox())!
    expect(arrow.y).toBeGreaterThan(email.y + email.height)
  })
})

const stories = [
  {
    path: '/how-i-build',
    title: 'How I Build | Crivac Creations',
    description: 'I make the decisions. Claude helps me build and check the work.',
    heading: 'How I Build',
    sections: ['What I Decide', 'What Claude Does', 'How It Gets Checked'],
    paragraphs: [
      'I make the decisions. Claude helps me build and check the work.',
      "I choose which apps to make, who they are for and what to leave out. I pick the names, the prices and the words on the page, and I decide when something is ready. An app that isn't finished says so on this site.",
      'Claude works with me on the code, the tests and the fixes. In Clipso, it helped me build smart search. In QuickRoute, it helped me replace a route search that froze the app at nine or more stops. In Yard Picker Pro, it is also part of the app: it suggests which parts to pull and reads the VIN from a photo.',
      'Velvet 21 has more than 90 automated tests, and QuickRoute has more than 120. They check things like the card rules and the order of the stops. On Clipso, Claude also reviews code changes on GitHub.',
      'This site was built the same way. One Claude agent built each part, a second one reviewed it, and I looked over the site before it went live.',
    ],
    links: [['See the Apps', '/#apps']],
  },
  {
    path: '/about',
    title: 'About David Crivac | Crivac Creations',
    description:
      "I'm David Crivac, a developer in San Diego. Crivac Creations is my one-person studio for apps and games.",
    heading: 'About',
    sections: [],
    paragraphs: [
      "I'm David Crivac, a developer in San Diego. Crivac Creations is my one-person studio for apps and games.",
      'Most of my projects start with a real problem from my own work, like pulling tables out of scanned PDFs or planning a delivery route.',
      'I work mainly in Swift and SwiftUI on Mac and iPhone apps, and use Flutter, TypeScript and JavaScript when a project needs them. Claude helps me build all of them.',
    ],
    links: [
      ['How I Build', '/how-i-build'],
      ['Contact', '/contact'],
    ],
  },
]

for (const story of stories) {
  test.describe(story.path, () => {
    test('has its title, description and words', async ({ page }) => {
      const response = await page.goto(story.path)
      expect(response?.status()).toBe(200)
      await expect(page).toHaveTitle(story.title)
      await expect(page.locator('meta[name="description"]')).toHaveAttribute(
        'content',
        story.description
      )
      const main = page.getByRole('main')
      await expect(main.getByRole('heading', { level: 1 })).toHaveText(story.heading)
      await expect(main.getByRole('heading', { level: 2 })).toHaveText(story.sections)
      await expect(main.locator('p')).toHaveText(story.paragraphs)
    })

    test('links where the copy says, with no more than one gradient button', async ({ page }) => {
      await page.goto(story.path)
      const links = page.getByRole('main').getByRole('link')
      await expect(links).toHaveText(story.links.map(([label]) => label))
      for (const [index, [, href]] of story.links.entries()) {
        await expect(links.nth(index)).toHaveAttribute('href', href)
      }
      expect(await gradient(page).count()).toBeLessThanOrEqual(1)
    })

    test('has no link that leads nowhere', async ({ page, request }) => {
      await page.goto(story.path)
      const hrefs = await page
        .locator('a[href]')
        .evaluateAll((links) => links.map((link) => link.getAttribute('href')!))
      // GitHub is left out so the tests do not depend on the network.
      const own = new Set(hrefs.filter((href) => href.startsWith('/')))
      expect(own.size).toBeGreaterThan(0)
      for (const href of own) {
        const [path, hash] = href.split('#')
        const response = await request.get(path, { maxRedirects: 0 })
        expect(response.status(), href).toBe(200)
        if (hash) expect(await response.text(), href).toContain(`id="${hash}"`)
      }
      expect(hrefs.filter((href) => !href.startsWith('/')).sort()).toEqual([
        'https://github.com/dcrivac',
        'mailto:admin@crivac.com',
      ])
    })

    test('is marked as the current page in the nav', async ({ page }) => {
      await page.goto(story.path)
      const marked = await page
        .locator('a[aria-current]')
        .evaluateAll((links) => links.map((link) => link.getAttribute('href')))
      expect(marked.length).toBeGreaterThan(0)
      expect(new Set(marked)).toEqual(new Set([story.path]))
    })

    test('has the headings on alternating grounds', async ({ page }) => {
      await page.goto(story.path)
      const grounds = await page
        .getByRole('main')
        .locator('section')
        .evaluateAll((sections) =>
          sections.map((section) => section.classList.contains('bg-gray-900'))
        )
      expect(grounds).toEqual(grounds.map((_, index) => index % 2 === 1))
      expect(grounds.length).toBe(story.sections.length + 1)
    })

    test.describe('with Reduce Motion on', () => {
      test.use({ contextOptions: { reducedMotion: 'reduce' } })

      test('is all there from the start and nothing moves', async ({ page }) => {
        await page.goto(story.path)
        const shown = await opacities(page)
        expect(shown.length).toBeGreaterThan(0)
        expect(new Set(shown)).toEqual(new Set(['1']))
        expect(await page.evaluate(() => document.getAnimations().length)).toBe(0)
      })
    })
  })
}

for (const width of [320, 768, 1280]) {
  test(`the text pages share one column at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 })
    const column = async (path: string, paragraph: string) => {
      await page.goto(path)
      return page
        .locator(paragraph)
        .first()
        .evaluate((element) => {
          const { x, width } = element.getBoundingClientRect()
          return { x, width }
        })
    }
    const privacy = await column('/privacy', 'main > p')
    expect(await column('/about', 'main .space-y-5 > p')).toEqual(privacy)
    expect(await column('/how-i-build', 'main .space-y-5 > p')).toEqual(privacy)
  })
}

test('/about names San Diego and offers no hire', async ({ request }) => {
  const response = await request.get('/about')
  expect(response.status()).toBe(200)
  const text = await response.text()
  expect(text).toContain('San Diego')
  expect(text).not.toMatch(/freelance|full-time|available for/i)
})
