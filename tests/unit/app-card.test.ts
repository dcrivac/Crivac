import { getContainerRenderer } from '@astrojs/react/container-renderer'
import { experimental_AstroContainer as AstroContainer } from 'astro/container'
import { loadRenderers } from 'astro:container'
import { expect, test } from 'vitest'
import AppCard from '../../components/site/AppCard.astro'
import { apps } from '../../src/data/apps'

async function render(images = apps[0].images) {
  const container = await AstroContainer.create({
    renderers: await loadRenderers([getContainerRenderer()]),
  })
  return container.renderToString(AppCard, {
    props: { app: { ...apps[0], images }, variant: 'featured' },
  })
}

test('a card shows its picture', async () => {
  expect(await render()).toMatch(/<img[^>]+clipso\.webp/)
})

test('a card without pictures leaves no empty box', async () => {
  const html = await render([])
  expect(html).toContain('Clipso')
  expect(html).not.toMatch(/<img|h-64/)
})
