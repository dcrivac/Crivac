import { existsSync } from 'node:fs'
import { expect, test } from 'vitest'
import { apps, type StudioApp } from '../../src/data/apps'

const bySlug = (slug: string) => apps.find((app) => app.slug === slug)!
const pictures = (app: StudioApp) => [...app.images, ...(app.card ? [app.card] : [])]

test('apps are listed in order', () => {
  const message =
    'If you added, removed or moved an app on purpose, make the list in tests/unit/apps.test.ts match src/data/apps.ts'
  expect(
    apps.map((app) => app.slug),
    message
  ).toEqual(['clipso', 'quickroute', 'blackjack', 'yard-picker-pro', 'pdftoexcel-pro'])
})

test('the one lead app is Shipped', () => {
  const leads = apps.filter((app) => app.placement === 'lead')
  expect(leads).toHaveLength(1)
  expect(leads[0].status).toBe('Shipped')
})

test.each(apps)('$slug offers the action its status calls for', (app) => {
  expect(app.action.kind).toBe(app.status === 'In development' ? 'notify' : 'link')
})

test.each(apps)('$slug images exist and have alt text', (app) => {
  for (const image of pictures(app)) {
    expect(existsSync(`public${image.src}`), image.src).toBe(true)
    expect(image.alt.trim()).not.toBe('')
  }
})

test.each(apps)('$slug has a wide picture for its card', (app) => {
  const { width, height } = app.card ?? app.images[0]
  expect(width / height).toBeGreaterThanOrEqual(1.9)
})

test.each(['clipso', 'quickroute', 'yard-picker-pro', 'pdftoexcel-pro'])(
  '%s pictures are marked as sample data',
  (slug) => {
    expect(bySlug(slug).card).toBeDefined()
    for (const image of pictures(bySlug(slug))) {
      expect(image.caption, image.src).toMatch(/^Sample data/)
    }
  }
)

test('Clipso has its approved tagline', () => {
  expect(bySlug('clipso').tagline).toBe('Keeps what you copy and helps you find it later.')
})

test('Clipso pictures of smart search say it is a Pro feature', () => {
  const pro = pictures(bySlug('clipso')).filter((image) => image.caption?.includes('Pro feature'))
  expect(pro.map((image) => image.src)).toEqual([
    '/projects/clipso/smart-search.webp',
    '/projects/clipso/card.webp',
  ])
})

test.each(apps)('$slug pictures have short names of their own', (app) => {
  const names = app.images.map((image) => image.name)
  expect(new Set(names).size).toBe(names.length)
  for (const name of names) expect(name).toMatch(/^.{3,30}$/)
})

test.each(apps)('$slug names at most three technologies', (app) => {
  expect(app.technologies?.length ?? 0).toBeLessThanOrEqual(3)
})

test('PDFtoExcel Pro does not promise a clean table', () => {
  expect(JSON.stringify(bySlug('pdftoexcel-pro'))).not.toMatch(/blank cells|clean/i)
})

test('blackjack shows an explanation, then the chart', () => {
  expect(bySlug('blackjack').images.map((image) => image.src)).toEqual([
    '/projects/blackjack/explanation.webp',
    '/projects/blackjack/strategy-chart.webp',
  ])
})

test.each(['quickroute', 'blackjack'])('%s does not link to its private source', (slug) => {
  expect(bySlug(slug).sourceUrl).toBeUndefined()
})

test.each(apps)('$slug has 3 or 4 points', (app) => {
  expect([3, 4]).toContain(app.points.length)
})

const notFreePlay = /sweep|redeem|redemption|cash|coin|prize|store/i
// A store's own address says "store", and no visitor reads it on the button.
const storeAddress = /^https:\/\/(play\.google\.com\/store\/|apps\.apple\.com\/)/
const readByVisitors = (app: StudioApp) =>
  JSON.stringify(app, (key, value) => (key === 'href' ? value.replace(storeAddress, '') : value))
const withButton = (label: string, href: string): StudioApp => ({
  ...bySlug('blackjack'),
  action: { kind: 'link', label, href },
})

test('blackjack is described as free play only', () => {
  expect(readByVisitors(bySlug('blackjack'))).not.toMatch(notFreePlay)
})

test.each([
  'https://play.google.com/store/apps/details?id=com.example.velvet21',
  'https://apps.apple.com/us/app/velvet-21/id1234567890',
])('the free play check allows the button to go to %s', (href) => {
  expect(readByVisitors(withButton('Get Velvet 21', href))).not.toMatch(notFreePlay)
})

test('the free play check still reads the button and other addresses', () => {
  const play = 'https://play.google.com/store/apps/details?id=com.example.velvet21'
  expect(readByVisitors(withButton('Open the Store', play))).toMatch(notFreePlay)
  const redeem = 'https://play.google.com/store/redeem?code=COINS'
  expect(readByVisitors(withButton('Get Velvet 21', redeem))).toMatch(notFreePlay)
  expect(readByVisitors(withButton('Get Velvet 21', 'https://example.com/store'))).toMatch(
    notFreePlay
  )
  expect(readByVisitors({ ...bySlug('blackjack'), tagline: 'Visit the store.' })).toMatch(
    notFreePlay
  )
})

test.each(apps)('$slug is not called open source', (app) => {
  expect(JSON.stringify(app)).not.toMatch(/open source/i)
})

test.each(apps)('$slug does not promise the fastest anything', (app) => {
  expect(JSON.stringify(app)).not.toMatch(/fastest/i)
})
