// Takes a picture of every preview into shots/, and records each one's height on its first line for the viewer.
import fs from 'node:fs'
import path from 'node:path'
import { components, open, previewUrl } from './browser.mjs'
import { project, root } from './paths.mjs'

const shots = path.join(root, 'shots')
fs.mkdirSync(shots, { recursive: true })
const { browser, context, errors } = await open({ viewport: { width: 960, height: 100 } })

await Promise.all(
  components.map(async (component) => {
    const page = await context.newPage()
    await page.goto(previewUrl(component))
    await page.waitForTimeout(400)
    const height = await page.evaluate(() =>
      Math.ceil(document.body.getBoundingClientRect().height)
    )
    await page.setViewportSize({ width: 960, height })
    await page.waitForTimeout(1200) // entrance animations
    await page.screenshot({ path: path.join(shots, `${component}.png`) })

    const file = path.join(project, 'components', component, 'preview.html')
    const html = fs.readFileSync(file, 'utf8')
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
