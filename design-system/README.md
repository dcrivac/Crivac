# Design system

The source of the **Crivac Creations** design system, a private Claude artifact that documents this
site's look: tokens, components, icons and writing rules. The site build skips this folder, and
nothing here is deployed.

It is the default for all design work on crivac.com, the current overhaul included. Start from it, and
change it on purpose: when the overhaul needs a new look, change it here and in the site's `components/`
in the same pull request.

## Design with it

1. Read `project/README.md`, the brand book: its rules come first.
2. Read `project/components/<Name>/README.md` for each component you use, and `project/components/index.d.ts`
   for its props. `src/parts.tsx` shows how it is built.
3. Take values from the token list in `scripts/tokens.mjs`. In the site's code, use the matching Tailwind
   class, such as `text-emerald-400` for `color-emerald-400`.
4. Run `npm run check` before you open the pull request.

## Files

| Path                 | What it is                                                                                              |
| -------------------- | ------------------------------------------------------------------------------------------------------- |
| `src/parts.tsx`      | The components, copied from the site's `components/site/` and given props                               |
| `src/index.tsx`      | What the bundle exports. `Button`, `Card`, `Input` and `Textarea` come straight from `components/ui`    |
| `scripts/tokens.mjs` | Every token and its usage note. Color values come from `globals.css` and Tailwind's palette             |
| `project/`           | What the artifact holds: the brand book (`README.md`), a README and preview per component, `index.d.ts` |
| `icons/`             | The Lucide icons in the artifact's Icons group. Project images come from `public/projects/`             |

`project/tokens.json`, `project/components/bundle.*` and `project/components/lib/` are built, so git
ignores them.

## Commands

Needs Node 22 or later. Run `npm ci` in the repo root first, then in this folder:

```bash
npm ci
npm run build    # tokens.json, bundle.js, bundle.css
npm run render   # a picture of every preview in shots/, and updates the preview heights
npm run check    # builds both, then compares the design system with the site
```

`check` draws each part the site uses with the site's own words, in a box of the same width, and compares
it with the built site, at 1280px, 768px and 390px where its layout changes or could. For everything inside
it reads the tag, text, role, `alt` and `aria-*`, and the styles listed in `props` in `scripts/check.mjs`, at
rest and, at 1280px, with hover and focus. Block headings on app pages have no part, so those are compared with the
`heading-lg` token. The forms are tried with answers made up on your computer, so nothing is sent. It also
tests the nav menu, the notify form, Reduce Motion, that components follow their tokens, and that form
fields work with a form library.

It reads the page, not pictures, so look at `shots/` too. It leaves out the base primitives on their own,
the parts and variants the site does not use now, where links lead, the previews' own layout, the pressed
state and the hero's particles. A line that starts with `FAIL` names what differs. To check one part, name it:
`node scripts/check.mjs ProjectCard`. That fails for a part with no comparison of its own. `StatusBadge`,
`TechChip` and `Textarea`, for example, are compared inside the parts that hold them.

On your own computer, run `npx playwright install chromium` once. Claude Code on the web already has
the browser, for the exact Playwright version pinned here.

## Update the artifact

1. Change `src/`, `scripts/tokens.mjs` and the docs in `project/` to match the site. In `tokens.mjs`,
   also set `ref` and `synced` near the end. Contrast ratios in the notes are typed by hand, so
   measure them again when a color changes.
2. Run `npm run build`, `npm run render` and `npm run check`. Look at `shots/`.
3. Ask Claude to update the "Crivac Creations" design system artifact from `design-system/project/`.
   The artifact can be edited in the browser too, so compare its files with these before replacing any.
   Save `design-system.json` last, starting from the artifact's current copy, and commit the result here.

This repo is public and the artifact is private, so keep the artifact's link out of here.
