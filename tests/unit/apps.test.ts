import { existsSync } from 'node:fs'
import { expect, test } from 'vitest'
import { apps, type StudioApp } from '../../src/data/apps'

const bySlug = (slug: string) => apps.find((app) => app.slug === slug)!
const pictures = (app: StudioApp) => [...app.images, ...(app.card ? [app.card] : [])]

test('apps are listed in order', () => {
  expect(apps.map((app) => app.slug)).toEqual([
    'clipso',
    'quickroute',
    'blackjack',
    'yard-picker-pro',
    'pdftoexcel-pro',
  ])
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

test.each(['quickroute', 'yard-picker-pro'])('%s pictures are marked as sample data', (slug) => {
  expect(bySlug(slug).card).toBeDefined()
  for (const image of pictures(bySlug(slug))) expect(image.caption, image.src).toBe('Sample data')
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

test('blackjack is described as free play only', () => {
  expect(JSON.stringify(bySlug('blackjack'))).not.toMatch(
    /sweep|redeem|redemption|cash|coin|prize|store/i
  )
})

test.each(apps)('$slug is not called open source', (app) => {
  expect(JSON.stringify(app)).not.toMatch(/open source/i)
})

test.each(apps)('$slug does not promise the fastest anything', (app) => {
  expect(JSON.stringify(app)).not.toMatch(/fastest/i)
})
