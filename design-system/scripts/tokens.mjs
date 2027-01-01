// Writes project/tokens.json. Values come from the site's theme file and Tailwind's palette; edit the usage notes here.
import fs from 'node:fs'
import path from 'node:path'
import { project, site, siteRequire } from './paths.mjs'

const th = fs.readFileSync(siteRequire.resolve('tailwindcss/theme.css'), 'utf8')
const tw = (n) => {
  const m = th.match(new RegExp(`--color-${n}:\\s*([^;]+);`))
  if (!m) throw new Error('No Tailwind color ' + n)
  return m[1].trim()
}
const dark = fs
  .readFileSync(path.join(site, 'components/styles/globals.css'), 'utf8')
  .match(/^\.dark \{([\s\S]*?)^\}/m)[1]
const sv = (n) => {
  const m = dark.match(new RegExp(`--${n}: ([^;]+);`))
  if (!m) throw new Error('No .dark value for ' + n)
  return m[1]
}

// P: a Tailwind color. A: that color at an opacity. s: a value of the .dark theme. sp: a spacing step.
const col = []
const P = (n, u) => col.push({ name: 'color-' + n, value: { dark: tw(n) }, usage: u })
const A = (n, a, u) => {
  const b = tw(n)
  let v = b.startsWith('#')
    ? b === '#000'
      ? `rgb(0 0 0 / ${a / 100})`
      : `rgb(255 255 255 / ${a / 100})`
    : b.replace(')', ` / ${a / 100})`)
  col.push({ name: `${n}-a${a}`, value: { dark: v }, usage: u })
}
P(
  'black',
  'Page ground: the body, hero, footer and every second section. Alternates with color-gray-900. Also the label on every emerald fill, and the strip under a card picture.'
)
P(
  'white',
  'Headings and primary text on color-black, color-gray-900 and every card. Never on an emerald fill, where it is 2.5:1: use color-black.'
)
P(
  'gray-300',
  'Body copy, nav links, form labels, the caption of a card picture. 14.3:1 on color-black, 12.1:1 on color-gray-900, 7:1 on color-gray-700.'
)
P(
  'gray-400',
  'Secondary copy: section leads, card descriptions, platforms, footer, field placeholders. 8.1:1 on color-black, 6.8:1 on color-gray-900, 7.1:1 on a field.'
)
P('gray-700', 'Fill of the small tech tag on compact project cards, under color-gray-300 text.')
P(
  'gray-900',
  'Raised ground: every second section, starting with the one under the hero or the page header. Alternates with color-black.'
)
P('emerald-200', 'Middle stop of the shimmer across the hero name. Also on the cover.')
P(
  'emerald-300',
  'Text of the Shipped status badge. 9.2:1 or more on its tint, on every ground and card.'
)
P(
  'emerald-400',
  'The accent for text and icons: text links, tech pills, hovered project titles, outline button label. 10.8:1 on color-black, 9.2:1 on color-gray-900. Also the hover fill of the solid button and the left stop of the gradient button on hover, under color-black text at 10.8:1.'
)
P(
  'emerald-500',
  'The accent for fills: the gradient and solid buttons. Label it in color-black, 8.5:1. Also the border of a focused field.'
)
P(
  'emerald-600',
  'Right stop of the primary button gradient, where color-black is 5.8:1, and of the emerald skill card rule, which the site does not use now.'
)
P(
  'blue-300',
  'Text of the In development status badge. 7.6:1 or more on its tint, on every ground and card.'
)
P(
  'blue-400',
  'Second accent. Right stop of the emerald heading rule, middle stop of the hero tagline.'
)
P('blue-600', 'Right stop of the blue skill card rule. Not used on the site now.')
P(
  'purple-300',
  'Text of the Beta status badge. 7.9:1 or more on its tint, on every ground and card.'
)
P(
  'purple-400',
  'Third accent. Left stop of the purple heading rule, right stop of the hero tagline.'
)
P('pink-400', 'Right stop of the purple heading rule.')
P('pink-500', 'Right stop of the purple skill card rule. Not used on the site now.')
P(
  'red-400',
  'Field error text, the border of a field with an error, and the title of a failed send. 6.8:1 on a form card. Always paired with a written message.'
)
A('white', 5, 'Fill of a skill chip. Not used on the site now.')
A(
  'white',
  10,
  'The hairline: border of every card, the nav, the footer and the rows of a list. Also the resting fill of icon links and the hover fill of the menu button and of skill chips, which the site does not use now. 1.2:1, so decorative only.'
)
A('white', 30, 'Hovered border of a compact project card; hero particles.')
A('white', 40, 'Border of a text field. 3.8:1 on a form card.')
A('white', 60, 'Resting colour of the hero scroll arrow. 7.4:1 on color-black.')
A('black', 10, 'Scrim over the picture on a project card at rest. It clears on hover.')
A('black', 20, 'The old hover scrim on a featured project image. Not used now.')
A('black', 30, 'Fill of a compact project card on color-gray-900.')
A('black', 40, 'The old scrim over project images. Not used now: use black-a10.')
A('black', 50, 'Fill of the lead project card on color-gray-900, and of feature cards.')
A('black', 70, 'Fill of the old icon links over project images. Not used now.')
A('black', 80, 'Nav bar once the page has scrolled or its menu is open, with a 12px backdrop blur.')
A(
  'gray-900',
  50,
  'Fill of featured project cards, the contact form card and the details list on color-black.'
)
A('gray-400', 15, 'Fill of the old Personal tool status badge. Not used now.')
A('gray-400', 40, 'Border of the old Personal tool status badge. Not used now.')
A(
  'emerald-500',
  10,
  'Emerald corner of the hero ground gradient. Hover fill of the outline button.'
)
A('emerald-500', 15, 'Fill of the Shipped status badge.')
A(
  'emerald-500',
  20,
  'Fill of tech pills; hover fill of round icon links; the light that follows the cursor in the hero.'
)
A('emerald-500', 30, 'Border of a tech pill.')
A('emerald-500', 40, 'Border of the Shipped status badge.')
A(
  'emerald-500',
  50,
  'Border of a lead or featured project card when hovered, and of the message that says a form was sent. Also the glow under the hero button and the border of the outline button.'
)
A('blue-500', 10, 'Middle of the hero ground gradient.')
A('blue-400', 15, 'Fill of the In development status badge.')
A('blue-400', 40, 'Border of the In development status badge.')
A('purple-500', 10, 'Purple corner of the hero ground gradient.')
A('purple-400', 15, 'Fill of the Beta status badge.')
A('purple-400', 40, 'Border of the Beta status badge.')
A(
  'red-400',
  50,
  'Border of the message that says a form may not have sent. Decorative: the words carry it.'
)
const s = (n, u) => col.push({ name: n, value: { dark: sv(n) }, usage: u })
s(
  'background',
  'Base of the .dark theme. The body paints color-black over it, so it is not seen on the site.'
)
s(
  'foreground',
  'Text on background, card and popover in the base primitives. Brand components use color-white.'
)
s(
  'card',
  'Default Card fill. Every card on the site replaces it with black-a50, black-a30 or gray-900-a50.'
)
s('card-foreground', 'Default text inside Card.')
s('popover', 'Ground for menus and popovers. Defined, not yet used on the site.')
s('popover-foreground', 'Text on popover.')
s(
  'primary',
  'Fill of a Button with no brand class: near white, not emerald. Use BrandButton for the main action.'
)
s('primary-foreground', 'Text on primary.')
s('secondary', 'Fill of the secondary Button variant.')
s('secondary-foreground', 'Text on secondary.')
s('muted', 'Quiet fill in the base primitives.')
s(
  'muted-foreground',
  'Placeholder and description text in the base primitives. 7.7:1 on background. The site uses color-gray-400 instead.'
)
s('accent', 'Hover fill of the ghost Button variant.')
s('accent-foreground', 'Text on accent, and the label of the base outline Button when hovered.')
s('destructive', 'Fill of the destructive Button variant, painted at 60%.')
s('destructive-foreground', 'Error colour in the base primitives. The site uses color-red-400.')
s('border', 'Default border of an element with no border class.')
s(
  'input',
  'Field and outline button fill at 30%. Border of the base Input and outline Button at full strength, where it is 1.4:1 on color-black.'
)
s(
  'ring',
  'Keyboard focus, the same emerald as color-emerald-400. Links, buttons and fields get it 3px wide at 50%, 3.2:1. Project cards get it solid, 9.8:1 or more.'
)
for (let i = 1; i <= 5; i++)
  s('chart-' + i, `Chart series ${i} of 5 from the theme file. The site has no charts yet.`)
const px = (r) => `${+(r * 14).toFixed(3)}px`
const sp = (n, u) => ({ name: 'space-' + n, value: px(n * 0.25), usage: u })
const spacing = [
  sp(0.5, 'Vertical padding of a status badge; thickness of the nav underline.'),
  sp(
    1,
    'Gap between small tags; height of the heading rule; gap from a field to its error, and from a details label to its value.'
  ),
  sp(1.5, 'Vertical padding of a skill chip. Not used on the site now.'),
  sp(2, 'Gap between pills; label to field; icon to label in a button.'),
  sp(2.5, 'Horizontal padding of a status badge.'),
  sp(3, 'Horizontal padding of pills, chips and fields; title to badge.'),
  sp(
    4,
    'Compact card padding; padding of a details row and a form result; gap between the fields of a short form.'
  ),
  sp(5, 'Icon size inside a link.'),
  sp(
    6,
    'Default card padding, page gutter, gap between fields, gap between compact cards, button to form result.'
  ),
  sp(
    8,
    'Form card padding, button side padding, gap between large cards, gap between nav links. Also app tagline to button.'
  ),
  sp(9, 'Height of buttons and fields: 31.5px.'),
  sp(10, 'The old icon link over project images. Not used now.'),
  sp(12, 'Standard icon link and menu button; gap between two columns; footer padding.'),
  sp(16, 'Section heading to content; bottom padding of an app page header.'),
  sp(20, 'Vertical padding of every section.'),
  sp(24, 'Width of the heading rule.'),
  sp(28, 'Top padding of an app page header, which clears the nav bar.'),
  sp(48, 'The old image height on a compact ProjectCard. Not used now: pictures are 2:1.'),
  sp(
    64,
    'Image height on a featured ProjectCard, its caption included, side by side from 1024px. Below that, pictures are 2:1.'
  ),
]
const T = {
  name: 'Crivac Creations',
  version: 1,
  color: { themes: [{ id: 'dark', name: 'Dark' }], tokens: col },
  type: {
    fonts: [],
    families: {
      sans: 'ui-sans-serif, system-ui, sans-serif, "Apple Color Emoji", "Segoe UI Emoji"',
    },
    groups: [
      {
        name: 'Display',
        family: 'sans',
        styles: [
          {
            name: 'hero-name',
            fontSize: '63px',
            lineHeight: '63px',
            fontWeight: 400,
            sample: 'Crivac Creations',
            usage: 'The name in the hero, once per site. 42px on 42px below 768px.',
          },
          {
            name: 'section-title',
            fontSize: '42px',
            lineHeight: '42px',
            fontWeight: 400,
            sample: 'More from the Studio',
            usage:
              'One per section, centred over a gradient rule. Also the app name on an app page. 31.5px on 35px below 768px.',
          },
          {
            name: 'hero-tagline',
            fontSize: '31.5px',
            lineHeight: '35px',
            fontWeight: 400,
            sample: 'Quality apps and games, built with Claude.',
            usage: 'The line under the hero name, in its own gradient. 21px on 28px below 768px.',
          },
        ],
      },
      {
        name: 'Headings',
        family: 'sans',
        styles: [
          {
            name: 'heading-xl',
            fontSize: '26.25px',
            lineHeight: '31.5px',
            fontWeight: 400,
            sample: 'Clipso',
            usage: 'The title of the lead project card.',
          },
          {
            name: 'heading-lg',
            fontSize: '21px',
            lineHeight: '28px',
            fontWeight: 400,
            sample: 'How It Works',
            usage: 'Block headings inside a section.',
          },
          {
            name: 'heading-md',
            fontSize: '17.5px',
            lineHeight: '24.5px',
            fontWeight: 400,
            sample: 'QuickRoute',
            usage: 'Featured project titles, skill card titles and the tagline of an app page.',
          },
          {
            name: 'heading-sm',
            fontSize: '15.75px',
            lineHeight: '24.5px',
            fontWeight: 400,
            sample: 'Yard Picker Pro',
            usage: 'Compact project and feature card titles.',
          },
          {
            name: 'brand-name',
            fontSize: '17.5px',
            lineHeight: '24.5px',
            fontWeight: 500,
            sample: 'Crivac Creations',
            usage: 'The name in the nav bar. There is no drawn logo.',
          },
        ],
      },
      {
        name: 'Text',
        family: 'sans',
        styles: [
          {
            name: 'greeting',
            fontSize: '15.75px',
            lineHeight: '24.5px',
            fontWeight: 400,
            letterSpacing: '0.7875px',
            sample: "Hello, I'm",
            usage: 'The old line above the hero name, in color-emerald-400. Not used now.',
          },
          {
            name: 'lead',
            fontSize: '15.75px',
            lineHeight: '24.5px',
            fontWeight: 400,
            sample: "I build each app with Claude's help.",
            usage:
              'Hero introduction and the description on the lead project card, in color-gray-400.',
          },
          {
            name: 'body-relaxed',
            fontSize: '14px',
            lineHeight: '22.75px',
            fontWeight: 400,
            sample: 'Most of my projects start with a real problem from my own work.',
            usage: 'Paragraphs and featured project descriptions.',
          },
          {
            name: 'body',
            fontSize: '14px',
            lineHeight: '21px',
            fontWeight: 400,
            sample: 'I make the decisions. Claude helps me build and check the work.',
            usage: 'Section leads, nav links, details values.',
          },
          {
            name: 'small',
            fontSize: '12.25px',
            lineHeight: '17.5px',
            fontWeight: 400,
            sample: 'Tells junkyard pickers which cars and parts are worth pulling.',
            usage:
              'Compact card copy, form labels, fields, errors, form results, pills and the small print in the footer.',
          },
          {
            name: 'button-label',
            fontSize: '12.25px',
            lineHeight: '17.5px',
            fontWeight: 500,
            sample: 'Get Clipso',
            usage: 'Every button.',
          },
          {
            name: 'caption',
            fontSize: '10.5px',
            lineHeight: '14px',
            fontWeight: 400,
            sample: 'In development',
            usage: 'Status badges, compact tech tags and picture captions only. The smallest size.',
          },
        ],
      },
    ],
  },
  spacing: {
    note: 'A 3.5px step: the root font size is 14px, so Tailwind step N is N x 3.5px.',
    tokens: spacing,
  },
  radius: {
    tokens: [
      { name: 'radius-xs', value: '3.5px', usage: 'Compact tech tags.' },
      {
        name: 'radius-sm',
        value: '4.75px',
        usage: 'Checkbox-scale controls. Not used on the site yet.',
      },
      {
        name: 'radius-md',
        value: '6.75px',
        usage: 'Fields, the solid button and the outline button.',
      },
      {
        name: 'radius-lg',
        value: '8.75px',
        usage:
          'The gradient button, the menu button and form results. Also skill chips, which the site does not use now. The source --radius (0.625rem).',
      },
      {
        name: 'radius-xl',
        value: '12.75px',
        usage: 'Every card, the details list and the pictures on an app page.',
      },
      {
        name: 'radius-full',
        value: '9999px',
        usage: 'Status badges, tech pills, round icon links.',
      },
    ],
  },
  shadow: {
    note: 'Glow, not elevation. The glows are emerald and mark the main action or a hovered item. The rings mark keyboard focus.',
    tokens: [
      {
        name: 'glow-button',
        value:
          '0 10px 15px -3px oklch(69.6% 0.17 162.48 / 0.5), 0 4px 6px -4px oklch(69.6% 0.17 162.48 / 0.5)',
        usage: 'Under the hero button, at rest.',
      },
      {
        name: 'glow-card',
        value: '0 0 30px rgba(16, 185, 129, 0.3)',
        usage: 'Lead or featured project card when hovered.',
      },
      {
        name: 'glow-icon',
        value: '0 0 20px rgba(16, 185, 129, 0.5)',
        usage: 'Round icon link when hovered.',
      },
      {
        name: 'glow-pill',
        value: '0 0 10px rgba(16, 185, 129, 0.4)',
        usage: 'The old hover of a tech pill. Not used now: chips do not react to the cursor.',
      },
      {
        name: 'focus-ring',
        value: '0 0 0 3px oklch(0.765 0.177 163.223 / 0.5)',
        usage:
          'Focused fields, links, outline buttons and base buttons. 3.2:1 on color-black and color-gray-900. The color is ring at 50%.',
      },
      {
        name: 'focus-ring-on-emerald',
        value: '0 0 0 3px #ffffff',
        usage:
          'Focused gradient and solid buttons, where an emerald ring would blend into the fill. 21:1 on color-black.',
      },
    ],
  },
  layout: {
    tokens: [
      {
        name: 'content-width',
        value: '1120px',
        usage: 'Maximum width of the nav and every section, with space-6 gutters.',
      },
      {
        name: 'app-width',
        value: '896px',
        usage: 'Maximum width of an app page header, with space-6 gutters.',
      },
      {
        name: 'reading-width',
        value: '588px',
        usage: 'Maximum width of section leads, the hero introduction and an app tagline.',
      },
    ],
  },
  blur: {
    tokens: [
      {
        name: 'blur-chip',
        value: '8px',
        usage: 'Backdrop of round icon links, and of skill cards.',
      },
      { name: 'blur-nav', value: '12px', usage: 'Backdrop of the scrolled nav bar.' },
      {
        name: 'blur-light',
        value: '64px',
        usage: 'The light that follows the cursor in the hero.',
      },
    ],
  },
  meta: {
    source: 'github',
    repo: 'dcrivac/Crivac',
    ref: 'studio-site@7285bc9',
    package: '.',
    paths: {
      tokens: ['components/styles/globals.css', 'tailwindcss@4.1.15 theme.css'],
      fonts: [],
      assets: ['public/projects'],
      docs: ['CLAUDE.md'],
    },
    components: {
      Button: 'components/ui/button.tsx',
      Card: 'components/ui/card.tsx',
      Input: 'components/ui/input.tsx',
      Textarea: 'components/ui/textarea.tsx',
      Hero: 'components/site/Hero.tsx',
      NavBar: 'components/site/NavBar.tsx',
      AppPageHeader: 'components/site/AppPageHeader.astro',
      SectionHeading: 'components/site/SectionHeading.astro',
      Footer: 'components/site/Footer.astro',
      BrandButton: 'components/site/ButtonLink.astro',
      IconLink: 'components/site/IconLink.astro',
      ProjectCard: 'components/site/AppCard.astro',
      AppPicture: 'components/site/AppPicture.astro',
      DetailsList: 'components/site/DetailsList.astro',
      StatusBadge: 'components/site/StatusBadge.astro',
      TechChip: 'components/site/TechChip.astro',
      NotifyForm: 'components/site/NotifyForm.tsx',
      FormField: 'components/site/FormParts.tsx',
      FormStatus: 'components/site/FormParts.tsx',
      Reveal: 'components/site/Reveal.astro',
    },
    synced: '2027-01-01',
  },
}
fs.writeFileSync(path.join(project, 'tokens.json'), JSON.stringify(T, null, 1))
console.log('tokens.json:', col.length, 'colors')
