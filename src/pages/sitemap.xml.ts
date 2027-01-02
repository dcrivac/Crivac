import type { APIRoute } from 'astro'
import { apps } from '@/src/data/apps'

const paths = [
  '/',
  ...apps.map((app) => `/apps/${app.slug}`),
  '/how-i-build',
  '/about',
  '/contact',
  '/privacy',
  '/quickroute/privacy',
]

export const GET: APIRoute = ({ site }) => {
  const urls = paths.map((path) => `  <url><loc>${new URL(path, site).href}</loc></url>`)
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.join('\n')}
</urlset>
`,
    { headers: { 'Content-Type': 'application/xml' } }
  )
}
