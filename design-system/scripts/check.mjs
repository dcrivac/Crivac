// Fails when a component no longer looks like the site, or stops following its tokens or Reduce Motion.
// Reads the site from dist/, so build it first: `npm run check` does.
import { open, previewUrl, siteUrl } from './browser.mjs'

let failed = 0
const report = (name, problems) => {
  if (problems.length) failed++
  console.log(
    `${problems.length ? 'FAIL' : 'ok  '} ${name}${problems.map((p) => `\n       ${p}`).join('')}`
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
]
// Computed styles, with colors as painted pixels so that two spellings of one color compare equal
const styles = (locator) =>
  locator.evaluate((element, names) => {
    const ctx = document.createElement('canvas').getContext('2d', { willReadFrequently: true })
    const pixel = (color) => {
      ctx.fillStyle = '#000'
      ctx.fillRect(0, 0, 1, 1)
      ctx.fillStyle = color
      ctx.fillRect(0, 0, 1, 1)
      return `rgb(${[...ctx.getImageData(0, 0, 1, 1).data].slice(0, 3)})`
    }
    const computed = getComputedStyle(element)
    return Object.fromEntries(
      names.map((name) => [
        name,
        computed[name]
          .replace(/(oklch|oklab|lab|rgba?|color)\([^()]*\)/g, pixel)
          .replace(/rgb\(0,0,0\) 0px 0px 0px 0px,? ?/g, '')
          .replace(/^(9999px|3\.35544e\+07px)$/, 'full'),
      ])
    )
  }, props)

const pairs = [
  {
    name: 'BrandButton gradient',
    component: 'BrandButton',
    site: (p) => p.locator('#home button').first(),
    preview: (p) => p.locator('button', { hasText: 'View My Work' }),
    states: ['rest', 'hover', 'focus'],
  },
  {
    name: 'BrandButton solid',
    component: 'BrandButton',
    site: (p) => p.locator('#contact button[type=submit]'),
    preview: (p) => p.locator('button', { hasText: 'Send Message' }),
    states: ['rest', 'hover', 'focus'],
    ignore: ['paddingLeft'], // full width on the site, padded in the preview
  },
  {
    name: 'BrandButton outline',
    component: 'BrandButton',
    site: (p) => p.locator('#projects a', { hasText: 'View More on GitHub' }),
    preview: (p) => p.locator('a', { hasText: 'View More on GitHub' }),
    states: ['rest', 'hover', 'focus'],
  },
  {
    name: 'FormField',
    component: 'FormField',
    site: (p) => p.locator('#firstName'),
    preview: (p) => p.locator('input').first(),
    states: ['rest', 'focus'],
  },
  {
    name: 'IconLink square',
    component: 'IconLink',
    site: (p) => p.locator('#contact a[aria-label]').first(),
    preview: (p) => p.locator('a').nth(1),
    states: ['rest', 'hover'],
  },
  {
    name: 'IconLink overlay',
    component: 'IconLink',
    site: (p) => p.locator('#projects a[aria-label*="on GitHub"]').first(),
    preview: (p) => p.locator('a').nth(2),
    states: ['rest', 'hover'],
  },
  {
    name: 'NavBar link',
    component: 'NavBar',
    site: (p) => p.locator('nav button').first(),
    preview: (p) => p.locator('nav').first().locator('button').first(),
    states: ['rest', 'hover', 'focus'],
  },
]

async function put(page, locator, state) {
  await page.bringToFront()
  if (state === 'hover') await locator.hover()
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
  const site = await context.newPage()
  await site.goto(siteUrl)
  await site.waitForTimeout(1500)
  for (const { name, component, states, ignore = [], ...find } of pairs) {
    const page = await context.newPage()
    await page.goto(previewUrl(component))
    const theirs = find.site(site)
    const ours = find.preview(page)
    await site.bringToFront()
    await theirs.scrollIntoViewIfNeeded()
    await site.waitForTimeout(900) // entrance animations
    for (const state of states) {
      await put(site, theirs, state)
      const expected = await styles(theirs)
      await put(page, ours, state)
      const actual = await styles(ours)
      report(
        `${name}, ${state}`,
        props
          .filter((p) => !ignore.includes(p) && expected[p] !== actual[p])
          .map((p) => `${p}: site ${expected[p]}, design system ${actual[p]}`)
      )
    }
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
  await page.waitForTimeout(3700) // longer than one turn of the job titles
  const still = before === (await layout())
  await browser.close()
  return still
}

async function menuWorks() {
  const { browser, context } = await open()
  const page = await context.newPage()
  await page.goto(previewUrl('NavBar'))
  const nav = page.locator('nav').nth(2) // the narrow one, which starts open
  const button = nav.locator('button[aria-controls]')
  const problems = []
  const expect = async (label, when) => {
    await page.waitForTimeout(100)
    const actual = await button.getAttribute('aria-label')
    if (actual !== label) problems.push(`${when}: expected "${label}", got "${actual}"`)
  }
  await expect('Close menu', 'at the start')
  await page.keyboard.press('Escape')
  await expect('Open menu', 'after Escape')
  await button.click()
  await expect('Close menu', 'after a click')
  await nav.getByRole('button', { name: 'skills' }).click()
  await expect('Open menu', 'after choosing a section')
  report('The nav menu opens and closes', problems)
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

await Promise.all([
  ...[...new Set(pairs.map((p) => p.component))].map((c) =>
    matchesSite(pairs.filter((p) => p.component === c))
  ),
  followsTokens(),
  menuWorks(),
  fieldsTakeRefs(),
  Promise.all([staysStill('reduce'), staysStill('no-preference')]).then(([reduce, normal]) => {
    report('The hero is still with Reduce Motion', reduce ? [] : ['something moved'])
    report('The hero moves without it', normal ? ['nothing moved'] : [])
  }),
])
console.log(failed ? `\n${failed} failed` : '\nAll passed')
process.exit(failed ? 1 : 0)
