import { getContainerRenderer } from '@astrojs/react/container-renderer'
import { experimental_AstroContainer as AstroContainer } from 'astro/container'
import { loadRenderers } from 'astro:container'
import { expect, test } from 'vitest'
import AppCard from '../../components/site/AppCard.astro'
import { apps, type StudioApp } from '../../src/data/apps'
import AppPage from '../../src/pages/apps/[slug].astro'

// A heading's colored rule is empty on purpose.
const emptyBox = /<(div|ul|figure)(?![^>]*data-accent)[^>]*>\s*<\/\1>/

const container = await AstroContainer.create({
  astroConfig: { site: 'https://crivac.com' },
  renderers: await loadRenderers([getContainerRenderer()]),
})
const card = (changes: Partial<StudioApp> = {}) =>
  container.renderToString(AppCard, {
    props: { app: { ...apps[0], ...changes }, variant: 'featured' },
  })

test('a card shows its picture', async () => {
  expect(await card()).toContain(`src="${(apps[0].card ?? apps[0].images[0]).src}"`)
})

test('a card without pictures leaves no empty box', async () => {
  const html = await card({ images: [], card: undefined })
  expect(html).toContain('Clipso')
  expect(html).not.toContain('data-picture')
  expect(html).not.toMatch(emptyBox)
})

test('a card without technologies has no empty list', async () => {
  for (const technologies of [undefined, []])
    expect(await card({ technologies })).not.toMatch(/<ul/)
})

test('an app page without pictures still lists what the app does', async () => {
  const html = await container.renderToString(AppPage, {
    props: { app: { ...apps[0], images: [], card: undefined } },
  })
  expect(html).toContain('What It Does')
  expect(html).toContain(apps[0].points[0])
  expect(html).not.toMatch(/<figure|<img/)
  expect(html).not.toMatch(emptyBox)
})
