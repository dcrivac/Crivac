// Fails when a component no longer looks like the site, or stops following its tokens or Reduce Motion.
// Reads the site from dist/, so build it first: `npm run check` does.
// To check one part, name it: node scripts/check.mjs ProjectCard
import fs from 'node:fs'
import path from 'node:path'
import { transformSync } from 'esbuild'
import { components, open, previewUrl, siteUrl } from './browser.mjs'
import { project, site as siteFolder } from './paths.mjs'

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
  'backgroundClip',
  'backdropFilter',
  'borderTopColor',
  'borderTopWidth',
  'borderBottomWidth',
  'borderBottomColor',
  'borderTopLeftRadius',
  'boxShadow',
  'filter',
  'opacity',
  'visibility',
  'marginTop',
  'marginBottom',
  'marginLeft',
  'marginRight',
  'paddingLeft',
  'paddingRight',
  'paddingTop',
  'paddingBottom',
  'rowGap',
  'columnGap',
  'width',
  'height',
  'display',
  'position',
  'top',
  'bottom',
  'left',
  'zIndex',
  'flexDirection',
  'justifyContent',
  'alignItems',
  'alignSelf',
  'textAlign',
  'maxWidth',
  'aspectRatio',
  'objectFit',
  'objectPosition',
  'fontSize',
  'fontWeight',
  'lineHeight',
  'letterSpacing',
  'textWrap',
  'textDecorationLine',
  'outlineColor',
  'outlineStyle',
  'outlineWidth',
  'scale',
  'rotate',
  'translate',
  'transitionDuration',
  'animationName',
  'textUnderlineOffset',
  'whiteSpace',
]

// What a part looks like and what it tells a screen reader, and with `deep` the same for everything inside it.
// Colors are read as painted pixels, so that two spellings of one color compare equal.
const look = (locator, { names = props, deep = false, drop } = {}) =>
  locator.evaluate(
    (root, { names, deep, drop }) => {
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
      const styles = (element, pseudo) => {
        const computed = getComputedStyle(element, pseudo)
        // The hero's light is placed by the cursor
        const placed = element.style.left ? ['top', 'bottom', 'left'] : []
        const wanted = names.filter((name) => !placed.includes(name))
        return Object.fromEntries(
          wanted.map((name) => [
            name + (pseudo ?? ''),
            computed[name]
              .replace(/(oklch|oklab|lab|rgba?|color)\([^()]*\)/g, pixel)
              .replace(/rgb\([^)]*\) 0px 0px 0px 0px,? ?/g, '')
              .replace(/^(9999px|3\.35544e\+07px)$/, 'full')
              .replace(/^auto \d+ \/ \d+$/, 'auto') // the picture's own size, from its attributes
              .replace(/\d+\.\d+(?=px)/g, (n) => String(Math.round(n * 10) / 10)),
          ])
        )
      }
      // Ids are generated, so a link between two elements is read as the text it leads to
      const aria = (element) =>
        Object.fromEntries(
          [...element.attributes]
            .filter(({ name }) => name === 'role' || name === 'alt' || name.startsWith('aria-'))
            .map(({ name, value }) => {
              if (!/^aria-(describedby|labelledby|controls)$/.test(name)) return [name, value]
              const target = document.getElementById(value)
              if (name === 'aria-controls') return [name, target ? 'found' : 'missing']
              return [name, target?.textContent ?? 'missing']
            })
        )
      // Astro wraps what it passes to a React part in elements that draw nothing
      const childrenOf = (element) =>
        [...element.children]
          .flatMap((child) => (child.localName.startsWith('astro-') ? childrenOf(child) : [child]))
          .filter((child) => !drop || !child.matches(drop))
      const textOf = (element) =>
        [...element.childNodes]
          .filter((node) => node.nodeType === Node.TEXT_NODE)
          .map((node) => node.data)
          .join('')
          .replace(/\s+/g, ' ')
          .trim()
      for (const animation of document.getAnimations())
        if (animation instanceof CSSAnimation) {
          animation.pause()
          animation.currentTime = 0
        }
      const nodes = []
      const visit = (element, label) => {
        const inside = childrenOf(element)
        const svg = element instanceof SVGElement
        const drawn = ['::before', '::after'].filter(
          (pseudo) => getComputedStyle(element, pseudo).content !== 'none'
        )
        nodes.push({
          label,
          facts: {
            tag: element.localName,
            ...aria(element),
            ...(element.labels?.length ? { label: element.labels[0].textContent } : {}),
            ...(svg ? { drawing: element.innerHTML } : {}),
            ...(deep && !svg ? { children: inside.length, text: textOf(element) } : {}),
            ...styles(element),
            ...Object.assign({}, ...drawn.map((pseudo) => styles(element, pseudo))),
            ...(element.placeholder ? styles(element, '::placeholder') : {}),
          },
        })
        if (!deep || svg) return
        for (const child of inside) {
          const twins = inside.filter((other) => other.localName === child.localName)
          const place = twins.length > 1 ? `:${twins.indexOf(child) + 1}` : ''
          visit(child, `${label} > ${child.localName}${place}`)
        }
      }
      visit(root, root.localName)
      return nodes
    },
    { names, deep, drop }
  )

// One line for each fact that differs: where it is, then both values
function differences(theirs, ours) {
  const found = []
  for (let i = 0; i < Math.max(theirs.length, ours.length); i++) {
    const [a, b] = [theirs[i], ours[i]]
    if (!a || !b)
      return [...found, { key: 'number of elements', site: theirs.length, ours: ours.length }]
    for (const fact of new Set([...Object.keys(a.facts), ...Object.keys(b.facts)])) {
      if (a.facts[fact] === b.facts[fact]) continue
      const key = ours.length > 1 ? `${b.label} ${fact}` : fact
      found.push({ key, site: a.facts[fact], ours: b.facts[fact] })
      if (fact === 'children') return found // what follows would not line up
    }
  }
  return found
}
const inWords = ({ key, site, ours }) => `${key}: site ${site}, design system ${ours}`

// The form service never gets a request: the site's form is answered here, and browser.mjs blocks other hosts
const answer = (success) => (site) =>
  site.route('https://api.web3forms.com/**', async (route) => {
    if (success === undefined) return // left waiting, to see the form while it sends
    await route.fulfill({
      status: success ? 200 : 500,
      headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' },
      json: { success },
    })
  })
const submit = (p) => p.locator('button[type=submit]').click()
const fill = async (p, fields) => {
  for (const [label, text] of Object.entries(fields))
    await p.getByLabel(label, { exact: true }).fill(text)
  await submit(p)
}
const sendNotify = (p) => fill(p, { Email: 'test@example.com' })
const sendContact = (p) =>
  fill(p, {
    'First Name': 'Test',
    'Last Name': 'Test',
    Email: 'test@example.com',
    Subject: 'Only a test',
    Message: 'This is never sent',
  })
const scrollDown = (p) => p.evaluate(() => scrollTo({ top: 400, behavior: 'instant' }))

// The facts the site shows, so cards are compared with the same words
const data = fs.readFileSync(path.join(siteFolder, 'src/data/apps.ts'), 'utf8')
const { apps } = await import(
  `data:text/javascript,${encodeURIComponent(transformSync(data, { loader: 'ts' }).code)}`
)
const cardProps = (app) => {
  const picture = app.card ?? app.images[0]
  return {
    variant: app.placement,
    title: app.name,
    href: `/apps/${app.slug}`,
    description: app.tagline,
    detail: app.points[0],
    image: picture?.src,
    imageAlt: picture?.alt,
    caption: picture?.caption,
    keep: picture?.keep,
    technologies: app.technologies,
    status: app.status,
  }
}

const sizes = [1280, 768, 390]
const hoverFocus = ['hover', 'focus']

// Each block is a part of the site, by selector, and the same part of the design system drawn by `draw` in a box
// of the same width, with the site's own `words`. Everything inside is compared, at each width of `at`.
// `parts` are hovered and focused. `before` readies the site's page, and `act` is done to both.
// `ignore` is for what the page sets and not the part, such as the space below a picture in a stack.
const blocks = [
  {
    name: 'Hero',
    component: 'Hero',
    site: 'main section',
    at: sizes,
    drop: '[aria-hidden=true] > span', // particles land at random
    words: { name: 'h1', tagline: 'h1 + p', lead: 'h1 + p + p', action: 'a[data-variant]' },
    draw: ({ C, h, words }) =>
      h(
        C.Hero,
        { ...words, more: { label: 'Scroll to the apps', href: '#apps' } },
        h(C.BrandButton, { href: 'https://clipso.app/' }, words.action),
        h(
          'div',
          { className: 'flex items-center gap-4' },
          h(C.IconLink, {
            icon: C.Icons.Github,
            label: 'GitHub',
            href: 'https://github.com/dcrivac',
          }),
          h(C.IconLink, { icon: C.Icons.Mail, label: 'Email', href: 'mailto:admin@crivac.com' })
        )
      ),
    parts: {
      'gradient button': ['a:has-text("Get Clipso")', hoverFocus],
      arrow: ['a[href="#apps"]', hoverFocus],
    },
  },
  {
    name: 'IconLink',
    component: 'IconLink',
    site: 'a[aria-label=GitHub]',
    draw: ({ C, h }) =>
      h(C.IconLink, {
        icon: C.Icons.Github,
        label: 'GitHub',
        href: 'https://github.com/dcrivac',
      }),
    states: ['rest', ...hoverFocus],
  },
  {
    name: 'BrandButton outline',
    component: 'BrandButton',
    site: 'a[data-variant=outline]',
    draw: ({ C, h }) =>
      h(C.BrandButton, { variant: 'outline', href: '/how-i-build' }, 'See How I Build'),
    states: ['rest', ...hoverFocus],
  },
  ...[
    ['at the top', '/'],
    ['on the current page', '/about'],
    ['scrolled', '/', scrollDown],
    [
      'on an app page with its menu open',
      '/apps/clipso',
      (p) => p.getByLabel('Open menu').click(),
      [390],
    ],
  ].map(([when, path, act, at = sizes]) => ({
    name: `NavBar ${when}`,
    component: 'NavBar',
    path,
    site: 'nav[aria-label=Main]',
    at,
    act,
    props: { current: path },
    draw: ({ C, h, props }) =>
      h(C.NavBar, {
        ...props,
        brand: 'Crivac Creations',
        items: [
          { label: 'Apps', href: '/#apps' },
          { label: 'How I Build', href: '/how-i-build' },
          { label: 'About', href: '/about' },
          { label: 'Contact', href: '/contact' },
        ],
      }),
    parts:
      when === 'at the top'
        ? {
            brand: ['a[href="/"]', ['focus']],
            link: ['a[href="/about"]', hoverFocus],
          }
        : {},
  })),
  ...['quickroute', 'clipso'].map((slug) => {
    const app = apps.find((a) => a.slug === slug)
    return {
      name: `AppPageHeader ${app.name}`,
      component: 'AppPageHeader',
      path: `/apps/${slug}`,
      site: 'main > div:has(h1)',
      at: sizes,
      words: { action: 'a[data-variant]' },
      props: {
        name: app.name,
        status: app.status,
        tagline: app.tagline,
        platforms: app.platforms,
        href: app.action.href ?? '#notify',
      },
      draw: ({ C, h, props: { href, ...props }, words }) =>
        h(C.AppPageHeader, props, h(C.BrandButton, { href }, words.action)),
      parts: { 'back link': ['a[href="/#apps"]', hoverFocus] },
    }
  }),
  ...[
    ['emerald', '/', 'emerald', 'h2'],
    ['purple', '/', 'purple', 'h2'],
    ['h1 with a lead', '/contact', 'purple', 'h1'],
  ].map(([name, path, accent, as]) => ({
    name: `SectionHeading ${name}`,
    component: 'SectionHeading',
    path,
    site: `main div:has(> ${as} + [data-accent=${accent}])`,
    at: sizes,
    words: { title: as, lead: `${as} ~ p` },
    props: { accent, as },
    draw: ({ C, h, props, words }) => h(C.SectionHeading, { ...props, ...words }),
  })),
  ...apps.map((app) => ({
    name: `ProjectCard ${app.placement}, ${app.name}`,
    component: 'ProjectCard',
    site: `div:has(> [data-slot=card] a[href="/apps/${app.slug}"])`,
    at: sizes,
    fill: true,
    states: ['rest', 'hover'],
    props: cardProps(app),
    draw: ({ C, h, props }) => h(C.ProjectCard, props),
    parts: {
      link: ['a', ['focus']],
      chip: ['ul li', ['hover']],
    },
  })),
  // One alone in its row, one on a phone beside the points, and one with no caption
  ...['pdftoexcel-pro', 'quickroute', 'blackjack'].map((slug) => {
    const { src, ...image } = apps.find((a) => a.slug === slug).images[0]
    return {
      name: `AppPicture ${image.name}`,
      component: 'AppPicture',
      path: `/apps/${slug}`,
      site: 'figure',
      at: sizes,
      states: ['rest', 'hover'],
      props: { ...image, src: siteUrl + src },
      draw: ({ C, h, props }) => h(C.AppPicture, props),
      ignore: ['figure marginBottom'],
      parts: { link: ['a', hoverFocus] },
    }
  }),
  {
    name: 'DetailsList',
    component: 'DetailsList',
    path: '/apps/clipso',
    site: 'dl',
    at: sizes,
    props: {
      items: [
        { label: 'Price', value: apps[0].price },
        { label: 'Privacy', value: 'Privacy policy', href: apps[0].privacyUrl },
        { label: 'Support', value: 'Send me a message', href: '/contact?subject=Clipso' },
        { label: 'Source', value: 'Source on GitHub', href: apps[0].sourceUrl },
      ],
    },
    draw: ({ C, h, props }) => h(C.DetailsList, props),
    parts: { link: ['a', hoverFocus] },
  },
  {
    name: 'Footer',
    component: 'Footer',
    site: 'footer',
    at: sizes,
    words: { note: 'p' },
    draw: ({ C, h, words }) =>
      h(
        C.Footer,
        {
          items: [
            { label: 'Apps', href: '/#apps' },
            { label: 'How I Build', href: '/how-i-build' },
            { label: 'About', href: '/about' },
            { label: 'Contact', href: '/contact' },
          ],
          links: [
            { label: 'admin@crivac.com', href: 'mailto:admin@crivac.com' },
            { label: 'GitHub', href: 'https://github.com/dcrivac' },
            { label: 'Privacy', href: '/privacy' },
          ],
        },
        words.note
      ),
    parts: {
      'page link': ['nav a', hoverFocus],
      'second link': ['nav + ul a', hoverFocus],
    },
  },
  ...[
    ['', 'Subject', { placeholder: 'Question about Clipso' }],
    [
      'multiline',
      'Message',
      { multiline: true, placeholder: 'What would you like to ask or tell me?' },
    ],
    [
      'with an error',
      'Email',
      { placeholder: 'your.email@example.com', error: 'Please enter a valid email address' },
      submit, // an empty form is stopped before it sends
    ],
  ].map(([kind, label, props, before]) => ({
    name: `FormField ${kind}`.trim(),
    component: 'FormField',
    path: '/contact',
    before,
    site: `form div:has(> label:text-is("${label}"))`,
    props: { label, ...props },
    draw: ({ C, h, props }) => h(C.FormField, props),
    at: sizes,
    within: 'space-y-6',
    parts: { field: ['input, textarea', ['focus']] },
  })),
  ...[
    ['at the start', undefined, undefined],
    ['with an error', undefined, submit],
    ['while it sends', undefined, sendNotify],
    ['sent', true, sendNotify],
    ['failed', false, sendNotify],
  ].map(([when, success, act]) => ({
    name: `NotifyForm ${when}`,
    component: 'NotifyForm',
    path: '/apps/quickroute',
    before: answer(success),
    site: 'form',
    at: sizes,
    drop: '[type=hidden], [name=botcheck]',
    act,
    props: { success },
    draw: ({ C, h, props }) =>
      h(C.NotifyForm, {
        appName: 'QuickRoute',
        onSend: () => new Promise((done) => props.success !== undefined && done(props.success)),
      }),
    parts: when === 'at the start' ? { button: ['button', hoverFocus] } : {},
  })),
  ...[
    ['sent', true],
    ['failed', false],
  ].map(([state, success]) => ({
    name: `FormStatus ${state}`,
    component: 'FormStatus',
    path: '/contact',
    before: async (site) => {
      await answer(success)(site)
      await sendContact(site)
    },
    site: 'form [aria-live]',
    at: sizes,
    words: { title: 'p', text: 'p + p' },
    props: { state },
    draw: ({ C, h, props: { state }, words }) => h(C.FormStatus, { state, [state]: words }),
  })),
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
  await page.waitForTimeout(100)
  await page.evaluate(() =>
    Promise.allSettled(
      document
        .getAnimations()
        .filter((animation) => animation instanceof CSSTransition)
        .map((transition) => transition.finished)
    )
  )
}

// Draws the part below an empty preview page, in a box as wide as the one it has on the site
async function drawPart(page, { draw, props = {}, fill, within = '' }, box, words) {
  await page.evaluate(
    ({ source, props, words, box, fill, within }) => {
      const { Crivac: C, React, ReactDOM } = window
      document.getElementById('root').remove()
      const place = document.body.appendChild(document.createElement('main'))
      place.className = 'dark text-white'
      place.style.cssText = `width:${box.width}px;padding:40px 0 2000px`
      const part = place.appendChild(document.createElement('div'))
      part.style.textAlign = box.textAlign
      if (fill)
        part.style.cssText += `;display:grid;grid-template-columns:minmax(0,1fr);min-height:${box.height}px`
      const h = React.createElement
      const drawn = new Function(`return ${source}`)()({ C, h, props, words })
      part.className = within
      // Something after it, as on the site, for a parent that spaces its children
      ReactDOM.createRoot(part).render(within ? [drawn, h('div', { key: 'next' })] : drawn)
    },
    { source: draw.toString(), props, words, box, fill, within }
  )
  return page.locator('main > div > *').first()
}

// Hover and focus need the front window, so each block has a browser for each width
async function matchesSite(block, width) {
  const { name, component, path = '/', at = [1280], states = ['rest'], parts = {}, drop } = block
  const { browser, context, errors } = await open({ viewport: { width, height: 900 } })
  try {
    const where = at.length > 1 ? `${name}, ${width}px` : name
    const site = await context.newPage()
    await site.goto(siteUrl + path)
    await site.waitForTimeout(700)
    await block.before?.(site)
    const theirs = site.locator(block.site).first()
    await theirs.waitFor({ state: 'attached', timeout: 5000 })
    await theirs.evaluate((e) => e.scrollIntoView({ block: 'center', behavior: 'instant' }))
    await site.waitForTimeout(1000) // entrance animations
    const { box, words } = await theirs.evaluate((element, selectors) => {
      let parent = element.parentElement
      while (getComputedStyle(parent).display === 'contents') parent = parent.parentElement
      const { width, height, paddingLeft, paddingRight, textAlign } = getComputedStyle(parent)
      const px = parseFloat
      const border = getComputedStyle(parent).boxSizing === 'border-box'
      return {
        box: {
          width: px(width) - (border ? px(paddingLeft) + px(paddingRight) : 0),
          height: px(height),
          textAlign,
        },
        words: Object.fromEntries(
          Object.entries(selectors).map(([key, selector]) => [
            key,
            element.querySelector(selector)?.textContent.replace(/\s+/g, ' ').trim(),
          ])
        ),
      }
    }, block.words ?? {})
    const page = await context.newPage()
    await page.goto(previewUrl(component))
    const ours = await drawPart(page, block, box, words)
    await ours.waitFor({ state: 'attached', timeout: 5000 })
    await page.waitForTimeout(300)
    for (const p of [site, page]) await block.act?.(p)
    const compare = async (state, find) => {
      const options = { deep: true, drop }
      await put(site, find(theirs), state)
      const expected = await look(find(theirs), options)
      await put(page, find(ours), state)
      const actual = await look(find(ours), options)
      return differences(expected, actual)
        .filter(({ key }) => !block.ignore?.includes(key))
        .map(inWords)
    }
    for (const state of states) report(`${where}, ${state}`, await compare(state, (part) => part))
    for (const [part, [selector, partStates]] of Object.entries(width === 1280 ? parts : {}))
      for (const state of partStates)
        report(
          `${name} ${part}, ${state}`,
          await compare(state, (block) => block.locator(selector).first())
        )
    report(`${where}, no page errors`, errors)
  } finally {
    await browser.close()
  }
}

// The site has one style of icon link, so the preview shows no other
async function iconLinkStyles() {
  const { browser, context } = await open({ viewport: { width: 1280, height: 900 } })
  const styles = async (url) => {
    const page = await context.newPage()
    await page.goto(url)
    const links = page.locator('a[aria-label]:has(> svg):not([href="#apps"])')
    await links.first().waitFor()
    return links.evaluateAll((all) => new Set(all.map((a) => a.className)).size)
  }
  const [site, ours] = [await styles(siteUrl), await styles(previewUrl('IconLink'))]
  report(
    'IconLink has the styles the site uses',
    site === ours ? [] : [inWords({ key: 'styles', site, ours })]
  )
  await browser.close()
}

// Headings inside an app page have no part of their own: they are plain `heading-lg`, left-aligned, with no rule
async function blockHeadings() {
  const { type, color } = JSON.parse(fs.readFileSync(path.join(project, 'tokens.json'), 'utf8'))
  const style = type.groups.flatMap((g) => g.styles).find(({ name }) => name === 'heading-lg')
  const ours = {
    fontSize: style.fontSize,
    lineHeight: style.lineHeight,
    fontWeight: String(style.fontWeight),
    color: color.tokens.find(({ name }) => name === 'color-white').value.dark,
    textAlign: 'start',
    rule: 'none',
  }
  const { browser, context } = await open()
  const page = await context.newPage()
  const problems = []
  for (const { slug } of apps) {
    await page.goto(`${siteUrl}/apps/${slug}`)
    for (const width of sizes) {
      await page.setViewportSize({ width, height: 900 })
      for (const title of ['What It Does', 'How It Works', 'Details']) {
        const site = await page.locator(`h2:text-is("${title}")`).evaluate((heading, white) => {
          const { fontSize, lineHeight, fontWeight, color, textAlign } = getComputedStyle(heading)
          const probe = document.body.appendChild(document.createElement('i'))
          probe.style.color = white
          const isWhite = getComputedStyle(probe).color === color
          probe.remove()
          const rule = heading.parentElement.querySelector('[data-accent]') ? 'yes' : 'none'
          return {
            fontSize,
            lineHeight,
            fontWeight,
            color: isWhite ? white : color,
            textAlign,
            rule,
          }
        }, ours.color)
        for (const key of Object.keys(ours))
          if (site[key] !== ours[key])
            problems.push(
              inWords({
                key: `${slug}, ${width}px, ${title} ${key}`,
                site: site[key],
                ours: ours[key],
              })
            )
      }
    }
  }
  report('Block headings on app pages are heading-lg, left-aligned, with no rule', problems)
  await browser.close()
}

// A lifted card leaves a gap under it. With the cursor there, the card stays up.
async function cardHoverSteady() {
  const { browser, context } = await open({ viewport: { width: 1280, height: 900 } })
  const atTheEdge = async (url) => {
    const page = await context.newPage()
    await page.goto(url)
    const card = page.locator('[data-slot=card]').first()
    await card.evaluate((e) => e.scrollIntoView({ block: 'center', behavior: 'instant' }))
    await page.waitForTimeout(1200)
    const box = await card.boundingBox()
    const lifts = []
    await page.mouse.move(box.x + box.width / 2, box.y + box.height - 3)
    for (let i = 0; i < 30; i++) {
      await page.mouse.move(box.x + box.width / 2 + (i % 2), box.y + box.height - 3)
      await page.waitForTimeout(50)
      lifts.push(
        parseFloat((await card.evaluate((e) => getComputedStyle(e).translate)).split(' ')[1] ?? 0)
      )
    }
    return lifts.slice(-10).every((lift) => lift === -8) ? 'stays up' : 'drops'
  }
  const [site, ours] = [await atTheEdge(siteUrl), await atTheEdge(previewUrl('ProjectCard'))]
  report('ProjectCard stays up with the cursor at its bottom edge', [
    ...(site === 'stays up' ? [] : [`site: ${site}`]),
    ...(ours === 'stays up' ? [] : [`design system: ${ours}`]),
  ])
  await browser.close()
}

async function previewOpens(component) {
  const { browser, context, errors } = await open()
  const page = await context.newPage()
  await page.goto(previewUrl(component))
  await page.waitForTimeout(300)
  const drawn = await page.locator('body *:visible:not(script)').count()
  report(`${component} preview opens`, drawn ? errors : [...errors, 'nothing is drawn'])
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
  const nav = page.locator('nav[aria-label=Main]').nth(2) // the narrow one, which starts open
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
  await press()
  await email.press('Enter')
  await page.waitForTimeout(100)
  const shown = () => result.getByText("You're on the list").count()
  expect('another press keeps the message', await shown(), 1)
  expect('another press shows no error', await email.getAttribute('aria-invalid'), null)
  expect('another press sends nothing', (await sent()).length, 2)
  await email.fill('david@')
  expect('typing takes the message away', await shown(), 0)
  await press()
  expect('the next address is checked', await email.getAttribute('aria-invalid'), 'true')
  await email.fill('david@example.com')
  await press()
  await page.waitForTimeout(100)
  await finish(true)
  await email.focus()
  await page.keyboard.insertText('david@example.com') // all at once, as a paste or autofill does
  expect('pasting the same address takes the message away', await shown(), 0)
  await email.press('Enter')
  await page.waitForTimeout(100)
  expect('the same address is sent once more', (await sent()).length, 4)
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
    const [expected, actual] = await Promise.all(
      [theirs, ours].map(async (block) => (await look(block, { names }))[0].facts)
    )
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

// Resetting a form empties its fields without React noticing, so the same text again is no change to it
async function fieldsReportSameText() {
  const { browser, context } = await open()
  const page = await context.newPage()
  await page.goto(previewUrl('FormField'))
  await page.evaluate(() => {
    const { Crivac, React, ReactDOM } = window
    window.heard = []
    const onChange = (event) => window.heard.push(event.target.value)
    const field = (multiline) =>
      React.createElement(Crivac.FormField, { key: multiline, label: 'Name', multiline, onChange })
    const form = document.body.appendChild(document.createElement('form'))
    ReactDOM.createRoot(form).render([field(false), field(true)])
  })
  const problems = []
  for (const tag of ['input', 'textarea']) {
    const field = page.locator(`body > form ${tag}`)
    for (let i = 0; i < 2; i++) {
      await field.focus()
      await page.keyboard.insertText('Ada')
      await field.evaluate((element) => element.form.reset())
    }
    const heard = (await page.evaluate(() => window.heard.splice(0))).join()
    if (heard !== 'Ada,Ada') problems.push(`${tag}: expected Ada,Ada, got ${heard}`)
  }
  report('Form fields report the same text after a reset', problems)
  await browser.close()
}

const only = process.argv[2]
const comparisons = [
  ...blocks.flatMap((block) =>
    (block.at ?? [1280]).map((width) => [block.component, () => matchesSite(block, width)])
  ),
  ['ProjectCard', cardHoverSteady],
  ['IconLink', iconLinkStyles],
  ['SectionHeading', blockHeadings],
  ['Reveal', revealMatches],
]
const jobs = [
  ...comparisons,
  ...components.map((component) => [component, () => previewOpens(component)]),
  ['FeatureCard', followsTokens],
  ['NavBar', menuWorks],
  ['NotifyForm', notifyFormWorks],
  ['BrandButton', hoverStaysStill],
  ['FormField', fieldsTakeRefs],
  ['FormField', fieldsReportSameText],
  [
    'Hero',
    async () =>
      report(
        'The hero is still with Reduce Motion',
        (await staysStill('reduce')) ? [] : ['something moved']
      ),
  ],
  [
    'Hero',
    async () =>
      report(
        'The hero moves without it',
        (await staysStill('no-preference')) ? ['nothing moved'] : []
      ),
  ],
].filter(([component]) => !only || component === only)
if (!jobs.length) {
  console.log(`Nothing checks ${only}`)
  process.exit(1)
}
// A few browsers at a time
await Promise.all(
  Array.from({ length: 8 }, async () => {
    while (jobs.length) {
      const [component, job] = jobs.shift()
      await job().catch((error) => report(`${component} check stopped`, [error.message]))
    }
  })
)

const compared = !only || comparisons.some(([component]) => component === only)
if (!compared) console.log(`\nNothing compares ${only} with the site on its own`)
if (failed) console.log(`\n${failed} failed`)
else if (compared) console.log('\nNothing differs from the site')
process.exit(failed || !compared ? 1 : 0)
