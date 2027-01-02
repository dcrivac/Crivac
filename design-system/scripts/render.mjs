// Takes a picture of every preview into shots/, and records each one's height on its first line for the viewer.
import fs from 'node:fs'
import path from 'node:path'
import { components, open, previewUrl } from './browser.mjs'
import { project, root } from './paths.mjs'

// Each preview is as wide as its first line says, or 960px
const widthOf = (html) => Number(html.match(/^<!-- @dsCard .*width=(\d+)/)?.[1] ?? 960)

const shots = path.join(root, 'shots')
fs.mkdirSync(shots, { recursive: true })
const { browser, context, errors } = await open()

await Promise.all(
  components.map(async (component) => {
    const file = path.join(project, 'components', component, 'preview.html')
    const html = fs.readFileSync(file, 'utf8')
    const width = widthOf(html)
    const page = await context.newPage()
    await page.setViewportSize({ width, height: 900 })
    await page.goto(previewUrl(component))
    await page.waitForTimeout(400)
    const height = await page.evaluate(() =>
      Math.ceil(document.body.getBoundingClientRect().height)
    )
    await page.setViewportSize({ width, height })
    await page.waitForTimeout(1200) // entrance animations
    await page.screenshot({ path: path.join(shots, `${component}.png`) })

    const next = html.replace(/^(<!-- @dsCard .*height=)\d+/, `$1${height}`)
    if (next !== html) {
      fs.writeFileSync(file, next)
      console.log(`${component}: height is now ${height}`)
    }
  })
)
await browser.close()
if (errors.length) {
  console.error(errors.join('\n'))
  process.exit(1)
}
console.log(`${components.length} pictures in design-system/shots/`)
