// Opens the previews and the built site in Chromium. Nothing listens on a port: requests are answered from disk.
import fs from 'node:fs'
import path from 'node:path'
import { chromium } from 'playwright'
import { project, root, site } from './paths.mjs'

const read = (file) => fs.readFileSync(path.join(project, file), 'utf8')
const types = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.json': 'application/json',
}

export const components = fs
  .readdirSync(path.join(project, 'components'))
  .filter((c) => fs.existsSync(path.join(project, 'components', c, 'preview.html')))

// The viewer gives each preview the tokens as CSS variables, then the bundle. This does the same.
function preview(component) {
  const tokens = JSON.parse(read('tokens.json'))
  const vars = Object.values(tokens)
    .flatMap((family) => family?.tokens ?? [])
    .map(
      (t) =>
        `--${t.name.replace('.', '\\.')}:${typeof t.value === 'string' ? t.value : t.value.dark};`
    )
  const head = [
    `<style>:root{${vars.join('')}--font-sans:${tokens.type.families.sans}}</style>`,
    `<style>${read('components/bundle.css')}</style>`,
    ...['lib/react.js', 'lib/react-dom.js', 'bundle.js'].map(
      (file) => `<script>${read(`components/${file}`)}</script>`
    ),
  ].join('')
  return read(`components/${component}/preview.html`).replace(
    '<html lang="en">',
    () => `<html lang="en" data-theme="dark">${head}`
  )
}

// Uploaded images are named by id in the previews. design-system.json says which file each id is: an icon, or a
// picture by its path in public/projects/.
function upload(id) {
  const groups = JSON.parse(read('design-system.json')).assetGroups
  const file = Object.values(groups)
    .flatMap((group) => Object.values(group.files))
    .find((f) => f.blob === id)
  if (!file) throw new Error(`design-system.json has no file with the id ${id}`)
  const dir = file.name.endsWith('.svg')
    ? path.join(root, 'icons')
    : path.join(site, 'public/projects')
  const found = path.join(dir, file.name)
  if (!fs.existsSync(found)) throw new Error(`${file.name}, id ${id}, is not in ${dir}`)
  return found
}

export const previewUrl = (component) => `http://design-system.test/${component}`
export const siteUrl = 'http://site.test'

// As the site's Worker does: /contact is contact.html, and a folder is not a page
function sitePage(pathname) {
  const file = path.join(site, 'dist', pathname === '/' ? 'index.html' : pathname)
  return path.extname(file) ? file : `${file}.html`
}

export async function open(options) {
  const browser = await chromium.launch()
  const context = await browser.newContext(options)
  const errors = []
  context.on('weberror', (e) => errors.push(e.error().message))
  await context.route('**/*', (route) => {
    const url = new URL(route.request().url())
    const send = (file) =>
      file && fs.existsSync(file)
        ? route.fulfill({ body: fs.readFileSync(file), contentType: types[path.extname(file)] })
        : route.fulfill({ status: 404 })
    if (url.host === 'site.test') {
      return send(sitePage(url.pathname))
    }
    if (url.host !== 'design-system.test') return route.abort()
    if (url.pathname.startsWith('/_blob/')) {
      try {
        return send(upload(url.pathname.slice(7)))
      } catch (error) {
        errors.push(error.message) // render and check both fail on these
        return route.fulfill({ status: 404 })
      }
    }
    const component = url.pathname.slice(1)
    if (!components.includes(component)) return route.fulfill({ status: 404 })
    return route.fulfill({ body: preview(component), contentType: types['.html'] })
  })
  return { browser, context, errors }
}
