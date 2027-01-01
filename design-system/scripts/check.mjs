// Fails when a component no longer looks like the site, or stops following its tokens or Reduce Motion.
// Reads the site from dist/, so build it first: `npm run check` does.
import { open, previewUrl, siteUrl } from './browser.mjs'

let failed = 0
let waiting = 0
// A known difference that David has not decided on yet is shown as `wait`, not as a failure
const report = (name, problems, undecided) => {
  if (problems.length) undecided ? waiting++ : failed++
  console.log(
    `${problems.length ? (undecided ? 'wait' : 'FAIL') : 'ok  '} ${name}${problems.map((p) => `\n       ${p}`).join('')}`
  )
}

const props = [
  'color',
  'backgroundColor',
  'backgroundImage',
  'borderTopColor',
  'borderTopLeftRadius',
  'boxShadow',
  'paddingLeft',
  'paddingTop',
  'fontSize',
  'height',
  'outlineColor',
  'outlineStyle',
  'outlineWidth',
  'fontWeight',
  'lineHeight',
  'maxWidth',
  'scale',
  'rotate',
  'translate',
]
// Computed styles, with colors as painted pixels so that two spellings of one color compare equal
const styles = (locator, names, pseudo) =>
  locator.evaluate(
    (element, [names, pseudo]) => {
      const ctx = document.createElement('canvas').getContext('2d', { willReadFrequently: true })
      const over = (ground, color) => {
        for (const fill of [ground, color]) {
          ctx.fillStyle = fill
          ctx.fillRect(0, 0, 1, 1)
        }
        return [...ctx.getImageData(0, 0, 1, 1).data].slice(0, 3)
      }
      // On black and on white, or every see-through black would look the same
      const pixel = (color) => `rgb(${over('#000', color)} | ${over('#fff', color)})`
      const computed = getComputedStyle(element, pseudo)
      return Object.fromEntries(
        names.map((name) => [
          name,
          computed[name]
            .replace(/(oklch|oklab|lab|rgba?|color)\([^()]*\)/g, pixel)
            .replace(/rgb\([^)]*\) 0px 0px 0px 0px,? ?/g, '')
            .replace(/^(9999px|3\.35544e\+07px)$/, 'full'),
        ])
      )
    },
    [names, pseudo]
  )

// Where the site shows each part, and the same part in its preview. `path` is the site's page, home if left out.
const link = (name) => (p) => p.locator('main').getByRole('link', { name, exact: true })
const inMain = (selector) => (p) => p.locator(`main ${selector}`).first()
const first = (selector) => (p) => p.locator(selector).first()
const navBar = (p, n = 0) => p.locator('nav[aria-label=Main]').nth(n)
const navLink = (bar, name) => bar.getByRole('link', { name, exact: true })
const field = (label) => (p) => p.getByLabel(label, { exact: true })
const card = (name, inside) => (p) => {
  const found = p.locator('[data-slot=card]', { has: p.getByRole('link', { name, exact: true }) })
  return inside ? found.locator(inside).first() : found
}
const all = ['rest', 'hover', 'focus']
const pointer = ['rest', 'hover']
const pairs = [
  {
    name: 'Hero name',
    component: 'Hero',
    site: first('h1 span'),
    preview: first('h1 span'),
  },
  {
    name: 'Hero tagline',
    component: 'Hero',
    site: first('h1 + p span'),
    preview: first('h1 + p span'),
  },
  {
    name: 'Hero lead',
    also: ['textAlign'],
    component: 'Hero',
    site: first('h1 + p + p'),
    preview: first('h1 + p + p'),
  },
  {
    name: 'Hero arrow',
    component: 'Hero',
    site: first('a[href="#apps"]'),
    preview: first('a[href="#apps"]'),
  },
  {
    name: 'BrandButton gradient',
    component: 'BrandButton',
    site: link('Get Clipso'),
    preview: first('a:has-text("Get Clipso")'),
    states: all,
  },
  {
    name: 'BrandButton outline',
    component: 'BrandButton',
    site: link('See How I Build'),
    preview: first('a:has-text("See How I Build")'),
    states: all,
  },
  {
    name: 'BrandButton solid',
    component: 'BrandButton',
    path: '/contact',
    site: first('button[type=submit]'),
    preview: first('button:has-text("Send Message")'),
    states: all,
    ignore: ['paddingLeft'], // full width on the site, padded in the preview
  },
  {
    name: 'NotifyForm button',
    component: 'NotifyForm',
    path: '/apps/quickroute',
    site: first('button[type=submit]'),
    preview: first('button[type=submit]'),
    states: all,
  },
  {
    name: 'FormField',
    component: 'FormField',
    path: '/contact',
    site: field('First Name'),
    preview: field('First Name'),
    states: ['rest', 'focus'],
  },
  {
    name: 'FormField multiline',
    component: 'FormField',
    path: '/contact',
    site: field('Message'),
    preview: field('Message'),
    states: ['rest', 'focus'],
  },
  {
    name: 'FormField with an error',
    component: 'FormField',
    path: '/contact',
    before: (p) => p.locator('button[type=submit]').click(), // an empty form is stopped before it sends
    site: field('Email'),
    preview: field('Email'),
    states: ['rest', 'focus'],
  },
  {
    name: 'FormField error text',
    component: 'FormField',
    path: '/contact',
    before: (p) => p.locator('button[type=submit]').click(),
    site: first('p[id$="-error"]'),
    preview: first('p[id$="-error"]'),
  },
  {
    name: 'IconLink glass',
    component: 'IconLink',
    site: link('GitHub'),
    preview: first('a[aria-label=GitHub]'),
    states: all,
  },
  {
    name: 'NavBar at the top',
    component: 'NavBar',
    site: (p) => navBar(p),
    preview: (p) => navBar(p),
  },
  {
    name: 'NavBar scrolled',
    component: 'NavBar',
    before: (p) => p.evaluate(() => scrollTo({ top: 400, behavior: 'instant' })),
    site: (p) => navBar(p),
    preview: (p) => navBar(p, 1),
  },
  {
    name: 'NavBar brand',
    component: 'NavBar',
    site: (p) => navLink(navBar(p), 'Crivac Creations'),
    preview: (p) => navLink(navBar(p), 'Crivac Creations'),
    states: ['rest', 'focus'],
  },
  {
    name: 'NavBar link',
    component: 'NavBar',
    site: (p) => navLink(navBar(p), 'About'),
    preview: (p) => navLink(navBar(p), 'About'),
    states: all,
  },
  {
    name: 'NavBar link to the current page',
    component: 'NavBar',
    path: '/about',
    site: (p) => navLink(navBar(p), 'About'),
    preview: (p) => navLink(navBar(p, 1), 'About'),
  },
  {
    name: 'NavBar underline of the current page',
    component: 'NavBar',
    path: '/about',
    site: (p) => navLink(navBar(p), 'About').locator('span'),
    preview: (p) => navLink(navBar(p, 1), 'About').locator('span'),
    also: ['width'],
  },
  {
    name: 'AppPageHeader name',
    also: ['textAlign'],
    component: 'AppPageHeader',
    path: '/apps/quickroute',
    site: first('h1'),
    preview: first('h1'),
  },
  {
    name: 'AppPageHeader tagline',
    component: 'AppPageHeader',
    path: '/apps/quickroute',
    site: first('div:has(> h1) + p'),
    preview: first('div:has(> h1) + p'),
  },
  {
    name: 'AppPageHeader platforms',
    component: 'AppPageHeader',
    path: '/apps/quickroute',
    site: (p) => p.getByText('iPhone · Android', { exact: true }),
    preview: (p) => p.getByText('iPhone · Android', { exact: true }),
  },
  ...['emerald', 'purple'].map((accent) => ({
    name: `SectionHeading ${accent} rule`,
    component: 'SectionHeading',
    site: first(`[data-accent=${accent}]`),
    preview: first(accent === 'purple' ? 'h1 + div' : 'h2 + div'),
  })),
  {
    name: 'SectionHeading h2',
    also: ['textAlign'],
    component: 'SectionHeading',
    site: inMain('h2:has(+ [data-accent])'),
    preview: first('h2'),
  },
  {
    name: 'SectionHeading line breaks',
    component: 'SectionHeading',
    site: inMain('h2:has(+ [data-accent])'),
    preview: first('h2'),
    only: ['textWrap'],
    undecided: true,
  },
  {
    name: 'SectionHeading h1',
    also: ['textAlign'],
    component: 'SectionHeading',
    path: '/contact',
    site: first('h1'),
    preview: first('h1'),
  },
  {
    name: 'SectionHeading lead',
    also: ['textAlign'],
    component: 'SectionHeading',
    path: '/contact',
    site: first('h1 ~ p'),
    preview: first('h1 ~ p'),
  },
  ...[
    ['lead', 'Clipso'],
    ['featured', 'QuickRoute'],
    ['compact', 'Yard Picker Pro'],
  ].flatMap(([variant, app]) =>
    [
      ['card', undefined, ['height']], // as tall as its own words and picture
      ['scrim', '[data-scrim]', ['height']],
      ['title', ':is(h2, h3, h4)'],
      ['description', 'div:has(> :is(h2, h3, h4)) + p', ['height']],
    ].map(([part, inside, ignore]) => ({
      name: `ProjectCard ${variant} ${part}`,
      component: 'ProjectCard',
      site: card(app, inside),
      preview: card(app, inside),
      states: pointer,
      ignore,
    }))
  ),
  {
    name: 'ProjectCard focus',
    component: 'ProjectCard',
    site: card('QuickRoute', 'a'),
    preview: card('QuickRoute', 'a'),
    states: ['focus'],
    pseudo: '::after',
    ignore: ['height'],
  },
  {
    name: 'ProjectCard picture shape',
    component: 'ProjectCard',
    site: (p) => card('Yard Picker Pro', '[data-scrim]')(p).locator('..'),
    preview: (p) => card('Yard Picker Pro', '[data-scrim]')(p).locator('..'),
    only: ['aspectRatio'],
    undecided: true,
  },
  {
    name: 'ProjectCard caption',
    component: 'ProjectCard',
    site: (p) => card('QuickRoute')(p).getByText('Sample data'),
    preview: (p) => card('QuickRoute')(p).getByText('Sample data'),
  },
  ...[
    ['Shipped', '/apps/clipso'],
    ['Beta', '/apps/yard-picker-pro'],
    ['In development', '/apps/quickroute'],
  ].map(([status, path]) => ({
    name: `StatusBadge ${status}`,
    component: 'StatusBadge',
    path,
    site: (p) => p.getByText(status, { exact: true }).first(),
    preview: (p) => p.getByText(status, { exact: true }),
  })),
  {
    name: 'TechChip pill',
    component: 'TechChip',
    site: (p) => p.getByText('SwiftUI', { exact: true }).first(),
    preview: (p) => p.getByText('SwiftUI', { exact: true }),
    states: pointer,
    ignore: ['height'], // a list item on the site, a span in the preview
  },
  {
    name: 'TechChip tag',
    component: 'TechChip',
    site: (p) => p.getByText('TypeScript', { exact: true }),
    preview: (p) => p.getByText('TypeScript', { exact: true }),
    ignore: ['height'],
  },
  {
    name: 'DetailsList',
    component: 'DetailsList',
    path: '/apps/clipso',
    site: first('dl'),
    preview: first('dl'),
    ignore: ['maxWidth'],
  },
  {
    name: 'DetailsList label',
    component: 'DetailsList',
    path: '/apps/clipso',
    site: first('dt'),
    preview: first('dt'),
  },
  {
    name: 'DetailsList link',
    component: 'DetailsList',
    path: '/apps/clipso',
    site: first('dd a'),
    preview: first('dd a'),
    states: all,
  },
  {
    name: 'Footer',
    component: 'Footer',
    site: first('footer'),
    preview: first('footer'),
  },
  {
    name: 'Footer page link',
    component: 'Footer',
    site: first('footer nav a'),
    preview: first('footer nav a'),
    states: all,
  },
  {
    name: 'Footer second link',
    component: 'Footer',
    site: first('footer nav + ul a'),
    preview: first('footer nav + ul a'),
    states: all,
  },
  {
    name: 'Footer note',
    also: ['textAlign'],
    component: 'Footer',
    site: first('footer p'),
    preview: first('footer p'),
  },
]

async function put(page, locator, state) {
  await page.bringToFront()
  if (state === 'hover')
    await locator.hover({ force: true }) // a card's link covers what is inside it
  else await page.mouse.move(1, 1)
  if (state === 'focus') {
    await page.keyboard.press('Tab') // so the browser treats the focus as from the keyboard
    await locator.focus()
  }
  await page.waitForTimeout(550) // transitions
}

// One browser per component: hover and focus need the front window
async function matchesSite(pairs) {
  const { browser, context, errors } = await open({ viewport: { width: 1280, height: 900 } })
  for (const pair of pairs) {
    const { name, component, path = '/', before, states = ['rest'] } = pair
    const names = (pair.only ?? [...props, ...(pair.also ?? [])]).filter(
      (p) => !pair.ignore?.includes(p)
    )
    const site = await context.newPage()
    const page = await context.newPage()
    try {
      await site.goto(siteUrl + path)
      await site.waitForTimeout(700)
      await before?.(site)
      await page.goto(previewUrl(component))
      const theirs = pair.site(site)
      const ours = pair.preview(page)
      await Promise.all([theirs, ours].map((part) => part.waitFor({ timeout: 5000 })))
      for (const part of [theirs, ours])
        await part.evaluate((e) => e.scrollIntoView({ block: 'nearest', behavior: 'instant' }))
      await site.waitForTimeout(900) // entrance animations
      for (const state of states) {
        await put(site, theirs, state)
        const expected = await styles(theirs, names, pair.pseudo)
        await put(page, ours, state)
        const actual = await styles(ours, names, pair.pseudo)
        report(
          `${name}, ${state}`,
          names
            .filter((p) => expected[p] !== actual[p])
            .map((p) => `${p}: site ${expected[p]}, design system ${actual[p]}`),
          pair.undecided
        )
      }
    } catch (error) {
      report(name, [error.message.split('\n').slice(0, 4).join(' ')])
    }
    await site.close()
    await page.close()
  }
  report(`${pairs[0].component}, no page errors`, errors)
  await browser.close()
}

async function followsTokens() {
  const { browser, context } = await open()
  const page = await context.newPage()
  await page.goto(previewUrl('FeatureCard'))
  await page.addStyleTag({
    content:
      ':root{--space-6:40px;--radius-xl:2px;--white-a10:#f00;--black-a50:#0f0;--color-emerald-400:#00f}',
  })
  await page.waitForTimeout(500)
  const actual = await page.evaluate(() => {
    const card = getComputedStyle(document.querySelector('[data-slot=card]'))
    const icon = getComputedStyle(document.querySelector('[data-slot=card] div'))
    return [
      card.padding,
      card.borderTopLeftRadius,
      card.borderTopColor,
      card.backgroundColor,
      icon.color,
    ]
  })
  const expected = ['40px', '2px', 'rgb(255, 0, 0)', 'rgb(0, 255, 0)', 'rgb(0, 0, 255)']
  report(
    'An edited token reaches the components',
    expected.flatMap((e, i) => (actual[i] === e ? [] : [`expected ${e}, got ${actual[i]}`]))
  )
  await browser.close()
}

async function staysStill(reducedMotion) {
  const { browser, context } = await open({ reducedMotion })
  const page = await context.newPage()
  await page.goto(previewUrl('Hero'))
  await page.waitForTimeout(800)
  const layout = () =>
    page.evaluate(() =>
      [...document.querySelectorAll('section *')]
        .map(
          (e) =>
            `${e.getBoundingClientRect().x.toFixed(1)},${e.getBoundingClientRect().y.toFixed(1)}`
        )
        .join(';')
    )
  const before = await layout()
  await page.waitForTimeout(3700) // long enough for some particles to come and go
  const still = before === (await layout())
  await browser.close()
  return still
}

// With Reduce Motion on, the cursor may change colors but not move or grow a part
async function hoverStaysStill() {
  const { browser, context } = await open({ reducedMotion: 'reduce' })
  const problems = []
  for (const [component, selector] of [
    ['ProjectCard', '[data-slot=card]'],
    ['ProjectCard', '[data-slot=card] img'],
    ['BrandButton', 'a'],
    ['IconLink', 'a'],
    ['NavBar', 'nav a[href="/about"]'],
  ]) {
    const page = await context.newPage()
    await page.goto(previewUrl(component))
    const part = page.locator(selector).first()
    await part.hover({ force: true })
    await page.waitForTimeout(200)
    const moved = await part.evaluate((element) => {
      const { scale, rotate, translate, transform } = getComputedStyle(element)
      return [scale, rotate, translate, transform].filter((value) => value !== 'none')
    })
    if (moved.length) problems.push(`${component} ${selector}: ${moved.join(', ')}`)
    await page.close()
  }
  report('Nothing moves under the cursor with Reduce Motion', problems)
  await browser.close()
}

async function menuWorks() {
  const { browser, context } = await open()
  const page = await context.newPage()
  await page.goto(previewUrl('NavBar'))
  const nav = navBar(page, 2) // the narrow one, which starts open
  const button = nav.locator('button[aria-controls]')
  const problems = []
  const expect = async (label, when) => {
    await page.waitForTimeout(100)
    const actual = await button.getAttribute('aria-label')
    if (actual !== label) problems.push(`${when}: expected "${label}", got "${actual}"`)
    const links = await nav.getByRole('link', { name: 'Contact' }).count()
    if (links !== (label === 'Close menu' ? 1 : 0)) problems.push(`${when}: ${links} menu links`)
  }
  await expect('Close menu', 'at the start')
  const marks = await page
    .locator('nav a[aria-current]:visible')
    .evaluateAll((links) => links.map((a) => `${a.textContent} ${a.getAttribute('aria-current')}`))
  if (marks.join() !== 'About page,Apps true') problems.push(`marked as current: ${marks}`)
  await page.keyboard.press('Escape')
  await expect('Open menu', 'after Escape')
  if (!(await button.evaluate((b) => b === document.activeElement)))
    problems.push('after Escape: the menu button does not have focus')
  await button.click()
  await expect('Close menu', 'after a click')
  await nav.getByRole('link', { name: 'How I Build' }).click()
  await expect('Open menu', 'after choosing a page')
  await button.click()
  await expect('Close menu', 'after a second click')
  await nav.getByRole('link', { name: 'Crivac Creations' }).focus()
  await page.keyboard.press('Shift+Tab')
  await expect('Open menu', 'after focus leaves the bar')
  report('The nav menu opens, closes and marks the current page', problems)
  await browser.close()
}

async function notifyFormWorks() {
  const { browser, context } = await open()
  const page = await context.newPage()
  await page.goto(previewUrl('NotifyForm'))
  await page.evaluate(() => {
    const { Crivac, React, ReactDOM } = window
    window.sent = []
    const onSend = (email) => {
      window.sent.push(email)
      return new Promise((done) => (window.finish = done))
    }
    const root = ReactDOM.createRoot(document.body.appendChild(document.createElement('main')))
    root.render(React.createElement(Crivac.NotifyForm, { appName: 'QuickRoute', onSend }))
  })
  const form = page.locator('main form')
  const email = form.getByLabel('Email')
  const problems = []
  const expect = (what, actual, expected) => {
    if (JSON.stringify(actual) !== JSON.stringify(expected))
      problems.push(`${what}: expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`)
  }
  const sent = () => page.evaluate(() => window.sent)
  const finish = async (ok) => {
    await page.evaluate((ok) => window.finish(ok), ok)
    await page.waitForTimeout(100)
  }
  const press = () => form.locator('button').click({ force: true })

  await email.fill('david@')
  await press()
  expect('a wrong address is marked', await email.getAttribute('aria-invalid'), 'true')
  expect('a wrong address is not sent', await sent(), [])
  if (problems.length) {
    report('The notify form checks, sends once and shows the result', problems)
    return browser.close() // the field is locked while it sends, so the rest can't run
  }
  await email.fill('david@example.com')
  await form.evaluate((element) => {
    element.requestSubmit()
    element.requestSubmit()
  })
  await page.waitForTimeout(100)
  await press()
  expect('pressing again sends once', await sent(), ['david@example.com'])
  expect(
    'the button keeps focus while sending',
    await form.locator('button').evaluate((b) => b === document.activeElement && !b.disabled),
    true
  )
  await finish(false)
  const result = form.locator('[aria-live]')
  expect('a failure offers email', await result.getByRole('link').count(), 1)
  expect('a failure keeps the address', await email.inputValue(), 'david@example.com')
  await press()
  await page.waitForTimeout(100)
  await finish(true)
  expect('success is shown', await result.getByText("You're on the list").count(), 1)
  expect('success clears the field', await email.inputValue(), '')
  report('The notify form checks, sends once and shows the result', problems)
  await browser.close()
}

// Compares a block below the fold with one on the site, before and after it comes into view
async function revealMatches() {
  const { browser, context } = await open({ viewport: { width: 1280, height: 900 } })
  const site = await context.newPage()
  await site.goto(siteUrl)
  const page = await context.newPage()
  await page.goto(previewUrl('Reveal'))
  await page.evaluate(() => {
    const { Crivac, React, ReactDOM } = window
    const box = document.body.appendChild(document.createElement('main'))
    box.style.paddingTop = '3000px'
    ReactDOM.createRoot(box).render(React.createElement(Crivac.Reveal, null, 'Block'))
  })
  await page.waitForTimeout(300)
  const theirs = site.locator('[data-reveal]').last()
  const ours = page.locator('main > div')
  const problems = []
  const compare = async (when, names) => {
    const [expected, actual] = await Promise.all([styles(theirs, names), styles(ours, names)])
    const values = (list) => [...new Set(list.split(', '))].join() // one per transitioned property
    for (const p of names)
      if (values(expected[p]) !== values(actual[p]))
        problems.push(`${when}, ${p}: site ${expected[p]}, design system ${actual[p]}`)
    return actual
  }
  const hidden = await compare('out of view', ['opacity', 'translate'])
  if (hidden.opacity !== '0') problems.push('out of view: nothing is hidden')
  for (const [tab, block] of [
    [site, theirs],
    [page, ours],
  ]) {
    await tab.bringToFront()
    await block.evaluate((element) => element.scrollIntoView({ behavior: 'instant' }))
    await tab.waitForTimeout(1500)
  }
  const shown = await compare('in view', [
    'opacity',
    'transitionProperty',
    'transitionDuration',
    'transitionTimingFunction',
  ])
  if (shown.opacity !== '1') problems.push('in view: still hidden')
  report('Reveal hides and shows a block as the site does', problems)
  await browser.close()
}

// A form library such as react-hook-form reads each field through its ref
async function fieldsTakeRefs() {
  const { browser, context } = await open()
  const page = await context.newPage()
  await page.goto(previewUrl('FormField'))
  const problems = await page.evaluate(async () => {
    const { Crivac, React, ReactDOM } = window
    const cases = [
      ['Input', {}, 'INPUT'],
      ['Textarea', {}, 'TEXTAREA'],
      ['FormField', { label: 'Name' }, 'INPUT'],
      ['FormField', { label: 'Message', multiline: true }, 'TEXTAREA'],
    ]
    const refs = cases.map(() => React.createRef())
    const fields = cases.map(([name, props], i) =>
      React.createElement(Crivac[name], { ...props, key: i, ref: refs[i] })
    )
    const root = ReactDOM.createRoot(document.body.appendChild(document.createElement('div')))
    root.render(fields)
    await new Promise((done) => setTimeout(done, 200))
    return cases.flatMap(([name, props, tag], i) => {
      const got = refs[i].current?.tagName
      return got === tag ? [] : [`${name} ${JSON.stringify(props)}: expected ${tag}, got ${got}`]
    })
  })
  report('Form fields pass their ref to the field', problems)
  await browser.close()
}

// A few browsers at a time
const jobs = [
  ...[...new Set(pairs.map((p) => p.component))].map(
    (c) => () => matchesSite(pairs.filter((p) => p.component === c))
  ),
  followsTokens,
  menuWorks,
  notifyFormWorks,
  revealMatches,
  hoverStaysStill,
  fieldsTakeRefs,
  async () =>
    report(
      'The hero is still with Reduce Motion',
      (await staysStill('reduce')) ? [] : ['something moved']
    ),
  async () =>
    report(
      'The hero moves without it',
      (await staysStill('no-preference')) ? ['nothing moved'] : []
    ),
]
await Promise.all(
  Array.from({ length: 6 }, async () => {
    while (jobs.length) {
      const job = jobs.shift()
      await job().catch((error) => report(`${job.name || 'A check'} stopped`, [error.message]))
    }
  })
)
console.log(failed ? `\n${failed} failed` : '\nAll passed')
if (waiting) console.log(`${waiting} known differences waiting for a decision`)
process.exit(failed ? 1 : 0)
