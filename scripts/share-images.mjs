// Makes the 1200x630 pictures shown when a page is shared. Run `npm run share-images` after
// changing an app's name, tagline, caption or card picture, then commit public/share/ and
// scripts/share-images.json (a unit test compares that record with the current data). Best on a
// Mac, so the font matches. It also works on Linux, such as in a cloud session, with a slightly
// different font. Not part of the site build.
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { chromium } from '@playwright/test'
import sharp from 'sharp'
import { apps } from '../src/data/apps.ts'
import { studioName, tagline } from '../src/data/site.ts'
import { shareRecord } from './share-record.ts'

const root = new URL('../', import.meta.url)
const out = new URL('public/share/', root)
const maxBytes = 300_000

const escape = (text) => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;')

// The kit's colors: black ground, white name, gray text, the purple rule used on black.
const html = (body) => `<!doctype html>
<meta charset="utf-8" />
<style>
  * { box-sizing: border-box; margin: 0; font-weight: 400; }
  body {
    width: 1200px; height: 630px; overflow: hidden; background: #000;
    display: flex; flex-direction: column; align-items: center; justify-content: center;
    padding: 0 48px; text-align: center; font-family: ui-sans-serif, system-ui, sans-serif;
  }
  h1 { color: #fff; font-size: 64px; line-height: 1.15; }
  p { color: oklch(0.872 0.01 258.338); font-size: 32px; line-height: 1.3; text-wrap: balance; }
  img {
    display: block; width: auto; margin-top: 24px;
    border: 1px solid rgb(255 255 255 / 0.15); border-radius: 12px;
  }
  figcaption {
    margin-top: 10px; color: oklch(0.872 0.01 258.338); font-size: 32px; line-height: 1.25;
  }
  .studio h1 { font-size: 104px; }
  .studio .rule {
    width: 192px; height: 8px; margin: 36px 0;
    background: linear-gradient(to right, oklch(0.714 0.203 305.504), oklch(0.718 0.202 349.761));
  }
  .studio p { font-size: 48px; }
  .studio .address { margin-top: 56px; color: oklch(0.765 0.177 163.223); font-size: 36px; }
</style>
${body}`

const studio = `<body class="studio">
  <h1>${escape(studioName)}</h1>
  <div class="rule"></div>
  <p>${escape(tagline)}</p>
  <p class="address">crivac.com</p>
</body>`

async function appBody(app) {
  // The picture is shown whole, as it is, with its label under it.
  const picture = app.card ?? app.images[0]
  const bytes = picture && (await readFile(new URL(`public${picture.src}`, root)))
  return `<body>
    <h1>${escape(app.name)}</h1>
    <p>${escape(app.tagline)}</p>
    ${bytes ? `<img src="data:image/webp;base64,${bytes.toString('base64')}" alt="" />` : ''}
    ${picture?.caption ? `<figcaption>${escape(picture.caption)}</figcaption>` : ''}
  </body>`
}

// Gives the picture the height the text leaves, and reports anything that does not fit.
const fit = () => {
  const image = document.querySelector('img')
  if (image) {
    image.style.height = '0px'
    const used = [...document.body.children].reduce((sum, element) => {
      const { marginTop } = getComputedStyle(element)
      return sum + element.getBoundingClientRect().height + parseFloat(marginTop)
    }, 0)
    const room = Math.floor(630 - used - 56)
    image.style.height = `${room}px`
    if (room < 300) return `only ${room}px left for the picture`
  }
  for (const element of document.body.children) {
    const box = element.getBoundingClientRect()
    if (box.left < 0 || box.right > 1200 || box.top < 0 || box.bottom > 630) {
      return `${element.tagName.toLowerCase()} runs off the edge`
    }
  }
}

const pages = [['studio', studio]]
for (const app of apps) pages.push([app.slug, await appBody(app)])

await mkdir(out, { recursive: true })
const browser = await chromium.launch()
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } })
  for (const [name, body] of pages) {
    await page.setContent(html(body))
    await page.evaluate(() => Promise.all([...document.images].map((image) => image.decode())))
    const problem = await page.evaluate(fit)
    if (problem) throw new Error(`${name}: ${problem}`)
    let png = await page.screenshot()
    // Pictures with a lot of texture need fewer colors to stay small enough.
    if (png.length >= maxBytes) {
      png = await sharp(png).png({ palette: true, quality: 95, effort: 10 }).toBuffer()
    }
    if (png.length >= maxBytes) throw new Error(`${name}: ${png.length} bytes is too big`)
    await writeFile(new URL(`${name}.png`, out), png)
    console.log(`public/share/${name}.png ${Math.round(png.length / 1000)} KB`)
  }
} finally {
  await browser.close()
}

// Written last, so a run that stops part way leaves the unit test asking for another.
await writeFile(
  new URL('scripts/share-images.json', root),
  `${JSON.stringify(await shareRecord(), null, 2)}\n`
)
