// Writes project/components/bundle.js, bundle.css and lib/ from src/ and the site's own components.
import fs from 'node:fs'
import path from 'node:path'
import { build } from 'esbuild'
import { project, root, site, siteRequire } from './paths.mjs'

const out = path.join(project, 'components')
fs.mkdirSync(path.join(out, 'lib'), { recursive: true })

// The components listed in the viewer. Icons is exported too but is not a component.
const names = [
  'Hero',
  'NavBar',
  'AppPageHeader',
  'SectionHeading',
  'Footer',
  'BrandButton',
  'Button',
  'IconLink',
  'Card',
  'FeatureCard',
  'SkillCard',
  'ProjectCard',
  'AppPicture',
  'DetailsList',
  'StatusBadge',
  'TechChip',
  'NotifyForm',
  'FormField',
  'FormStatus',
  'Input',
  'Textarea',
  'Reveal',
]

// React is loaded once by the page, from lib/, and shared with the bundle
const globals = {
  react: 'module.exports=window.React',
  'react-dom': 'module.exports=window.ReactDOM',
  'react/jsx-runtime': `const R=window.React;const j=(t,p,k)=>R.createElement(t,k===undefined?p:{...p,key:k});module.exports={jsx:j,jsxs:(t,p,k)=>{const {children,...r}=p;return R.createElement(t,k===undefined?r:{...r,key:k},...(Array.isArray(children)?children:[children]))},Fragment:R.Fragment}`,
}
const reactFromPage = {
  name: 'react-from-page',
  setup(b) {
    b.onResolve({ filter: /^react(-dom)?(\/jsx-runtime)?$/ }, (a) => ({
      path: a.path,
      namespace: 'page',
    }))
    b.onLoad({ filter: /.*/, namespace: 'page' }, (a) => ({
      contents: globals[a.path],
      loader: 'js',
    }))
  },
}

const js = await build({
  entryPoints: [path.join(root, 'src/index.tsx')],
  bundle: true,
  minify: true,
  write: false,
  format: 'iife',
  globalName: 'Crivac',
  jsx: 'automatic',
  define: { 'process.env.NODE_ENV': '"production"' },
  legalComments: 'none',
  plugins: [reactFromPage],
})
const header = { format: 4, namespace: 'Crivac', components: names.map((name) => ({ name })) }
const bundle =
  `/* @ds-bundle: ${JSON.stringify(header)} */\n` +
  js.outputFiles[0].text.replace(/^"use strict";/, '').replace(/^var Crivac=/, 'window.Crivac=')
// The page inlines the bundle in a <script>, which these would end early
if (/<\/script|<!--/i.test(bundle)) throw new Error('bundle.js holds a </script or <!-- literal')
fs.writeFileSync(path.join(out, 'bundle.js'), bundle)

// CSS: the site's stylesheet without its color values, which tokens.json owns, and only the classes used here
const globalsFile = path.join(site, 'components/styles/globals.css')
const source = fs
  .readFileSync(globalsFile, 'utf8')
  .replace(/^@source .*\n/gm, '')
  .replace(
    /^:root \{[\s\S]*?^\}\n/m,
    ':root {\n  --font-size: 14px;\n  --font-weight-medium: 500;\n  --font-weight-normal: 400;\n}\n'
  )
  .replace(/^\.dark \{[\s\S]*?^\}\n/m, '')
  .replace(
    "@import 'tailwindcss';",
    `@import 'tailwindcss' source(none);
@source "${root}/src";
@source "${site}/components/ui/{button,card,input,textarea}.tsx";
@source "${project}/components/*/preview.html";`
  )
const postcss = siteRequire('postcss')
const tailwind = siteRequire('@tailwindcss/postcss')
let css = (await postcss([tailwind({ optimize: false })]).process(source, { from: globalsFile }))
  .css

const tokens = JSON.parse(fs.readFileSync(path.join(project, 'tokens.json'), 'utf8'))
const has = new Set(Object.values(tokens).flatMap((f) => f?.tokens?.map((t) => t.name) ?? []))

// A nested `&` can't match ::after, so colors wrapped like this would be lost there. Browsers that read nested
// CSS all have color-mix, so the wrapper isn't needed.
css = css.replace(
  /@supports \(color: color-mix\(in lab, red, red\)\) \{\s*& \{\s*([^{}]*?)\s*\}\s*\}/g,
  '$1'
)

// Colors, alpha steps, spacing and radii read the tokens, so an edit to a token reaches the components
css = css
  .replace(/^\s*--(color-[a-z]+(?:-\d+)?):\s*[^;]+;\n/gm, (m, n) => (has.has(n) ? '' : m))
  .replace(
    /color-mix\(in oklab, var\(--color-([a-z]+(?:-\d+)?)\) (\d+)%, transparent\)/g,
    (m, color, alpha) => {
      if (!has.has(`${color}-a${alpha}`)) throw new Error(`Add ${color}-a${alpha} to tokens.mjs`)
      return `var(--${color}-a${alpha})`
    }
  )
  .replace(/calc\(var\(--spacing\) \* ([\d.]+)\)/g, (m, n) =>
    has.has(`space-${n}`) ? `var(--space-${n.replace('.', '\\.')})` : m
  )
  .replace(/calc\(var\(--radius\) - 4px\)/g, 'var(--radius-sm)')
  .replace(/calc\(var\(--radius\) - 2px\)/g, 'var(--radius-md)')
  .replace(/calc\(var\(--radius\) \+ 4px\)/g, 'var(--radius-xl)')
  .replace(/(border-radius:\s*)var\(--radius\)/g, '$1var(--radius-lg)')
  .replace(/border-radius:\s*0\.25rem/g, 'border-radius: var(--radius-xs)')
  .replace(/border-radius:\s*calc\(infinity \* 1px\)/g, 'border-radius: var(--radius-full)')
fs.writeFileSync(path.join(out, 'bundle.css'), css)

for (const lib of ['react', 'react-dom']) {
  const dir = path.dirname(siteRequire.resolve(`${lib}/package.json`))
  fs.copyFileSync(path.join(dir, `umd/${lib}.production.min.js`), path.join(out, `lib/${lib}.js`))
}
console.log(`bundle.js: ${bundle.length} bytes\nbundle.css: ${css.length} bytes`)
