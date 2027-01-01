import { expect, test } from 'vitest'
import worker from '../../workers/site.js'

const env = { ASSETS: { fetch: async () => new Response('asset') } }

test('www redirects to the same path and query on crivac.com', async () => {
  const request = new Request('https://www.crivac.com/apps/clipso?x=1')
  const response = await worker.fetch(request, env)

  expect(response.status).toBe(301)
  expect(response.headers.get('location')).toBe('https://crivac.com/apps/clipso?x=1')
})
