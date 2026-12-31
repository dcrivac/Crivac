Crivac Creations is David Crivac's studio for native Mac and iPhone apps and the web tools behind them. The look is a dark page, white type at regular weight, and emerald used as light: it marks the main action and whatever is under the cursor.

## Rules to build by

- Set every page dark. There is no light theme. Put `class="dark"` and `color-scheme: dark` on `<html>` and `color-black` on `<body>`, so overscroll, scrollbars and form controls are dark too. A `dark` class on an inner element leaves the page behind it white.
- Alternate section grounds: `color-black`, then `color-gray-900`. Never use a third.
- Put a dark card on a grey section (`black-a50`) and a grey card on a black section (`gray-900-a50`). Give both a `white-a10` border.
- Set headings in `color-white`, paragraphs in `color-gray-300`, supporting copy in `color-gray-400`.
- Use `color-emerald-400` for accent text and icons and `color-emerald-500` for fills. Text and icons on an emerald fill are always `color-black`.
- Allow one gradient button per page.

## Voice

Write as David, in the first person, plainly and with specifics. Name the framework, the algorithm or the number.

> I build native apps for Mac and iPhone in Swift and SwiftUI, along with the web tools and backends behind them. Each one starts with a real problem and ships with tests, licensing and deployment.

- Open a project with what it does for someone, then say how: "Tells junkyard pickers which cars and parts are worth pulling, with the profit math shown."
- Say what is finished and what is not. Use the three statuses: Shipped, In development, Personal tool.
- Section titles, form labels and buttons are Title Case: "Featured Projects", "First Name", "View My Work". Card titles are sentence case: "Privacy first".
- Error messages say what to fix: "Message must be at least 10 characters".
- No emoji. Exclamation marks only in the contact invitation and the sent message.

## Color

| Use | Token |
|---|---|
| Page grounds | `color-black`, `color-gray-900` |
| Card fills | `black-a50`, `black-a30`, `gray-900-a50` |
| Hairlines | `white-a10`; `emerald-500-a50` when hovered |
| Field borders | `white-a40`; `color-emerald-500` when focused |
| Keyboard focus | `focus-ring`; `focus-ring-on-emerald` on emerald buttons |
| Text | `color-white`, `color-gray-300`, `color-gray-400`; `color-black` on emerald |
| Accent | `color-emerald-400` for text, `color-emerald-500` for fills |
| Errors | `color-red-400`, always with a message |

Blue, purple and pink never fill a surface or color a control. They appear only as gradient partners and, for blue, in the In development badge.

Names ending in `-a` and a number are the same color at that opacity: `emerald-500-a20` is `color-emerald-500` at 20%. If you change a base color, change its steps too.

Tokens such as `background`, `card` and `primary` belong to the base primitives. `primary` is near white, not emerald.

### Gradients

All run left to right.

| Where | Stops |
|---|---|
| Heading rule, about and projects | `color-emerald-400` to `color-blue-400` |
| Heading rule, skills and contact | `color-purple-400` to `color-pink-400` |
| Gradient button | `color-emerald-500` to `color-emerald-600`; `color-emerald-400` to `color-emerald-500` when hovered |
| Nav underline | `color-emerald-400` to `color-blue-400` |
| Hero role line | `color-emerald-400`, `color-blue-400`, `color-purple-400` |
| Hero name | `color-white`, `color-emerald-200`, `color-white` |

Do not add new ones, and do not set gradient text anywhere but the hero.

### Known contrast gaps

The gaps recorded in the first version are fixed on the live site. One is left in the stock base fields, so do not use them bare.

| Pair | Ratio | Needs | Use instead |
|---|---|---|---|
| `input` border of a bare `Input` or `Textarea` | 1.4:1 | 3:1 | `FormField`, 3.8:1 |

## Type

- One family: the reader's own system font, from the `sans` stack. That is San Francisco on Apple devices. There is no web font to load.
- Size does the work, not weight. Everything is regular (400) except buttons and the name in the nav bar (500). Never use bold.
- The root size is 14px, so `body` is 14px and `small` is 12.25px. Do not go below `caption`.
- Centre section titles and leads. Left-align everything inside cards, except skill cards.

## Space and layout

- Space moves in steps of 3.5px. `space-6` is the default inside cards and at the page edge; `space-20` pads sections top and bottom; `space-16` separates a heading from its content.
- Hold content to `content-width` and leads to `reading-width`.
- Featured projects sit two across from 1024px and compact ones three across. Skill cards sit three across from 768px. Below that, stack.

## Shape and depth

- Cards are `radius-xl`, controls `radius-md` or `radius-lg`, badges and pills `radius-full`. Nothing is square except the heading rule.
- Depth comes from translucent fills and hairlines. Resting and hover shadows are emerald glows: `glow-button` at rest under the hero button, the others only on hover.

## Motion

- Blocks enter once, sliding 30px up over 0.8 seconds, each sibling 0.1 seconds later. Use `Reveal`.
- Hover changes take 0.3 seconds. Featured project cards lift 8px and take 0.5.
- Press and hover scaling uses a spring with stiffness 400 and damping 17.
- Only the hero moves on its own: role line, shimmer, particles and arrow.
- With Reduce Motion on, nothing moves.

## Icons

- Use [Lucide](https://lucide.dev) at its default 2px stroke. The thirteen in use are in the Icons group and in the bundle as `Icons`.
- Draw them at 28px in feature cards, 21px in icon tiles, 17.5px in icon links and 14px in the smallest links.
- Icons are `color-emerald-400` when they lead a card or row, `color-white` inside a link.
- Never use emoji or drawn illustrations as icons.

## Logo and imagery

There is no drawn logo. Set "Crivac Creations" in `brand-name`, in `color-white`. Do not invent a mark. The site's favicon, a plain emerald "C" on black, is a placeholder and not a logo.

Project images are real screenshots of the product. Crop them to fill, cover them with `black-a40`, and lighten that to `black-a20` on hover.

## Not included

- Toasts use the Sonner library's dark, rich-color theme at the top right, with no brand styling.
- The other base primitives in the codebase (tabs, dialog, select and so on) are stock and unused, so they have no brand treatment here.
- The light values and the sidebar colors in the theme file are never shown, so they are left out.
