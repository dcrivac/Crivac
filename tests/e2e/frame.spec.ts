import { expect, test, type Page } from '@playwright/test'

const navLinks: [label: string, href: string][] = [
  ['Apps', '/#apps'],
  ['How I Build', '/how-i-build'],
  ['About', '/about'],
  ['Contact', '/contact'],
]

const tagline = 'Quality apps and games, built with Claude.'

async function openHome(page: Page) {
  await page.goto('/')
  await expect(page.locator('astro-island')).not.toHaveCount(0)
  await expect(page.locator('astro-island[ssr]')).toHaveCount(0)
}

const mainNav = (page: Page) => page.getByRole('navigation', { name: 'Main' })

test('the header links to each page', async ({ page }) => {
  await openHome(page)
  const nav = mainNav(page)
  for (const [label, href] of navLinks) {
    await expect(nav.getByRole('link', { name: label, exact: true })).toHaveAttribute('href', href)
  }
  await expect(nav.getByRole('link', { name: 'Crivac Creations' })).toHaveAttribute('href', '/')
  await expect(nav.getByRole('button', { name: 'Open menu' })).toBeHidden()
  await expect(nav.locator('[aria-current]')).toHaveCount(0)
})

test.describe('on a 320px phone', () => {
  test.use({ viewport: { width: 320, height: 568 } })

  test('the menu opens, closes on Escape and returns focus', async ({ page }) => {
    await openHome(page)
    const nav = mainNav(page)
    await expect(nav.getByRole('link', { name: 'About' })).toBeHidden()

    await nav.getByRole('button', { name: 'Open menu' }).click()
    for (const [label, href] of navLinks) {
      const link = nav.getByRole('link', { name: label, exact: true })
      await expect(link).toBeVisible()
      await expect(link).toHaveAttribute('href', href)
    }

    await nav.getByRole('link', { name: 'About' }).focus()
    await page.keyboard.press('Escape')
    await expect(nav.getByRole('link', { name: 'About' })).toBeHidden()
    await expect(nav.getByRole('button', { name: 'Open menu' })).toBeFocused()
  })

  test('choosing a link closes the menu', async ({ page }) => {
    await openHome(page)
    const nav = mainNav(page)
    await nav.getByRole('button', { name: 'Open menu' }).click()
    await nav.getByRole('link', { name: 'Apps' }).click()
    await expect(page).toHaveURL('/#apps')
    await expect(nav.getByRole('link', { name: 'Apps' })).toBeHidden()
  })

  for (const path of ['/', '/no-such-page']) {
    test(`${path} does not scroll sideways`, async ({ page }) => {
      await page.goto(path)
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth
      )
      expect(overflow).toBe(0)
    })
  }
})

test('the footer has the Claude note, contact links and page links', async ({ page }) => {
  await page.goto('/')
  const footer = page.getByRole('contentinfo')
  await expect(
    footer.getByText(
      'Claude is made by Anthropic. Crivac Creations is independent and not affiliated with Anthropic.',
      { exact: true }
    )
  ).toBeVisible()
  for (const href of [
    'mailto:admin@crivac.com',
    'https://github.com/dcrivac',
    '/privacy',
    ...navLinks.map(([, href]) => href),
  ]) {
    await expect(footer.locator(`a[href="${href}"]`)).toBeVisible()
  }
})

test('the home page has one gradient button, for Clipso', async ({ page }) => {
  await page.goto('/')
  const button = page.locator('[data-variant="gradient"]')
  await expect(button).toHaveCount(1)
  await expect(button).toHaveText('Get Clipso')
  await expect(button).toHaveAttribute('href', 'https://clipso.app/')
})

test('the home page hydrates without errors', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text())
  })
  await openHome(page)
  await expect(page.locator('[data-particle]')).toHaveCount(30)
  expect(errors).toEqual([])
})

test.describe('with JavaScript off', () => {
  test.use({ javaScriptEnabled: false })

  test('the heading and tagline can be read', async ({ page, request }) => {
    await page.goto('/')
    await expect(page.getByRole('heading', { level: 1, name: 'Crivac Creations' })).toBeVisible()
    await expect(page.getByText(tagline, { exact: true })).toBeVisible()
    // toBeVisible passes at zero opacity.
    expect(await (await request.get('/')).text()).not.toMatch(/opacity:\s*0[;"]/)
  })
})

test('the hero moves by default', async ({ page }) => {
  await openHome(page)
  await expect.poll(() => page.evaluate(() => document.getAnimations().length)).toBeGreaterThan(0)
})

test.describe('with Reduce Motion on', () => {
  test.use({ contextOptions: { reducedMotion: 'reduce' } })

  test('nothing moves', async ({ page }) => {
    await openHome(page)
    await page.waitForTimeout(500)
    expect(await page.evaluate(() => document.getAnimations().length)).toBe(0)
    await expect(page.locator('[data-particle]')).toHaveCount(0)
  })
})

test.describe('a revealed block', () => {
  const addBlock = (page: Page) =>
    page.route('/', async (route) => {
      const response = await route.fetch()
      const body = (await response.text()).replace(
        '</main>',
        '<div data-reveal id="block" style="margin-top:100vh">Block</div></main>'
      )
      await route.fulfill({ response, body })
    })
  const opacity = (page: Page) =>
    page.locator('#block').evaluate((block) => getComputedStyle(block).opacity)

  test('appears when scrolled to', async ({ page }) => {
    await addBlock(page)
    await page.goto('/')
    expect(await opacity(page)).toBe('0')
    await page.locator('#block').scrollIntoViewIfNeeded()
    await expect.poll(() => opacity(page)).toBe('1')
  })

  test('is there from the start without an IntersectionObserver', async ({ page }) => {
    await page.addInitScript(() => Reflect.deleteProperty(window, 'IntersectionObserver'))
    await addBlock(page)
    await page.goto('/')
    expect(await opacity(page)).toBe('1')
  })

  test.describe('with Reduce Motion on', () => {
    test.use({ contextOptions: { reducedMotion: 'reduce' } })

    test('is there from the start', async ({ page }) => {
      await addBlock(page)
      await page.goto('/')
      expect(await opacity(page)).toBe('1')
    })
  })
})
