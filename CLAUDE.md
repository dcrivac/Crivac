# crivac.com: Crivac Creations

The site of Crivac Creations, David Crivac's app studio, live at **https://crivac.com** (www.crivac.com redirects there).

## Stack
- **Astro 7 (static pages) + React 18 + TypeScript**, Tailwind CSS v4, framer-motion.
- Every page is plain HTML at its own address. In the browser, React runs only in the nav bar, the hero and the two forms.
- Pages must be readable with JavaScript off, and nothing may move with Reduce Motion on.

## How to edit content (most common task)

| What you want to change | File | What to look for |
|---|---|---|
| **Apps** (wording, status, price, button, pictures) | `src/data/apps.ts` | the app's entry in `apps` |
| Studio name, tagline | `src/data/site.ts` | `studioName`, `tagline`. The name is also typed into `src/layouts/Page.astro`, page titles, the footer and `404.astro`: search for it |
| Home page text | `src/pages/index.astro` | `lead`, `howIBuild`, the section headings, the "Get Clipso" button |
| How I Build | `src/pages/how-i-build.astro` | `lead` and the paragraph text |
| About | `src/pages/about.astro` | `intro` and the paragraphs (`intro` is split at "one-person": change both together) |
| App page headings and buttons | `src/pages/apps/[slug].astro`, `components/site/AppPageHeader.astro` | the headings, "Email Me When It's Ready" |
| Contact page text | `src/pages/contact.astro` | the heading and lead |
| Form labels and messages | `components/site/ContactForm.tsx`, `NotifyForm.tsx`, `FormParts.tsx` | labels, errors, sent and failed text |
| Privacy page | `src/pages/privacy.astro` | the paragraph text |
| Nav links | `src/data/nav.ts` | `navItems` (the footer shows them too) |
| Footer email, links and Anthropic note | `components/site/Footer.astro` | `links` and the last paragraph |
| Contact email address | several files | search for `admin@crivac.com` |

Some tests quote the words, names and addresses on the site. After an edit, run `npm test`, then
`npm run build` and `npm run test:e2e`, and update the tests that quote what you changed. A push to
`main` runs only `npm test` before it deploys. The browser tests run on pull requests.

### Launch an app
In `src/data/apps.ts`, change two fields of the app's entry. Its card, page, badge and button follow.

```ts
status: 'Shipped',
action: { kind: 'link', label: 'Get QuickRoute', href: 'https://...' },
```

`action: { kind: 'notify' }` shows the "email me when it's ready" form instead. `status` is `Shipped`,
`Beta` or `In development`: the first two take a link, the last takes the form (a test checks this).

Then:
- Change the words that still call it unfinished, such as `lead` in `src/pages/index.astro`.
- Its card stays where it was, for example under "In the Works". To move it, change `placement` and
  move the entry too: `apps` is in home page order (`lead`, then `featured`, then `compact`). A move
  also needs `npm run share-images` and the new order in `tests/unit/apps.test.ts`. Two tests in
  `tests/e2e/pages.spec.ts` also expect QuickRoute to be the second entry.
- The form tests use QuickRoute's page. When QuickRoute launches, point them at an app that still has
  the form: in `tests/e2e/forms.spec.ts`, replace `/apps/quickroute` with `/apps/blackjack`, and
  `QuickRoute` with `Velvet 21` in `Notify me: QuickRoute` and `QuickRoute is ready`.

### Add an app
1. In `src/data/apps.ts`, copy an entry and put the copy after the others of its `placement`
   (`featured`, `compact`, or `lead`, which only one app has, a Shipped one). The order of `apps` is
   the order on the home page.
2. Change every field, including a new `slug`: the page appears at `/apps/<slug>`. Delete `price`,
   `privacyUrl` and `sourceUrl` if the app has none. Give 3 or 4 `points` and 1 to 3 `technologies`.
3. Put WebP pictures in `public/projects/<slug>/`, each with its real `width` and `height`, an `alt`
   and a short `name` of its own. `card` is the wide picture on the home page (at least 1.9 times as
   wide as tall, such as 1200x600). If the pictures have captions, always give `card`, with its caption:
   without it a test fails.
4. Add the `slug`, in the same position, to the order list in `tests/unit/apps.test.ts`, and `/apps/<slug>` to `addresses` in
   `tests/e2e/site.spec.ts`.
5. Run `npm run share-images`, then the tests. Commit the new pictures with the change.

### Rules for the words
- Claim only what the app does today. Caption pictures with invented content "Sample data".
- Velvet 21 is free play. Never mention or show coins, a store or redemption. A test rejects the word
  "store" anywhere in its entry, including inside a Google Play address.
- Say "Source on GitHub", not "open source", unless the repo has a license.
- Crivac Creations is independent. Never suggest that Anthropic endorses it.

## Run locally
```bash
npm ci             # first time, and after dependencies change
npm run dev        # local server with live reload
npm run build      # checks types, then builds to dist/
npm run preview    # serves dist/ the way Cloudflare does, on port 8788 (build first)
npm test           # unit tests
npm run test:e2e   # browser tests (build first; port 8788 must be free)
npm run format     # prettier
```
Builds need `PUBLIC_WEB3FORMS_KEY` in `.env` (see `.env.example`) and stop without a 36-character key.
Before the first `npm run test:e2e`, run `npx playwright install chromium`.

## Deploy (automatic)

**Push to `main` → it goes live automatically.** No manual steps.

crivac.com is served by the Cloudflare Worker `crivac-site` (custom domains `crivac.com` and
`www.crivac.com`; the Worker 301s www to crivac.com).
`.github/workflows/deploy.yml` runs on every push to `main`: it builds the site and runs
`wrangler deploy`, which uploads `dist/` as the Worker's static assets plus `workers/site.js`.
Pull requests build and run the tests, so a broken build shows up before merge.

- `wrangler.jsonc` holds the Worker config (name, account, assets dir, custom domain).
- **A deploy replaces every static file on the Worker.** Anything served from crivac.com must
  live in this repo (`public/` is copied into `dist/` as is, e.g. `public/projects/`).
- `workers/site.js` serves the assets plus one route, `/ebay-deletion.php`: Yard Picker Pro's
  eBay Marketplace Account Deletion endpoint, still registered at this crivac.com URL in the
  eBay developer portal. POST notices get a 204 (the app stores no eBay user data). The GET
  challenge needs the Worker secret `EBAY_VERIFICATION_TOKEN` (the token in eBay's portal),
  and only runs when the endpoint is saved again there. Keep this route until the portal points
  at Yard Picker Pro's own domain, or eBay can disable the app's keys.
- The old `POST /api/generate` proxy to Anthropic was removed because it was open to anyone.
  Don't add a route that spends an API key without auth and a rate limit.
- `src/pages/404.astro` is the not-found page (`not_found_handling: "404-page"` in `wrangler.jsonc`).
- `public/_redirects` sends the old `/yp2.html` to Yard Picker Pro's own domain.
- `public/robots.txt` and the sitemap are for Google. `src/pages/sitemap.xml.ts` builds the sitemap:
  app pages come from `apps` by themselves. Add any other new page to `paths` there, and to
  `addresses` in `tests/e2e/site.spec.ts`, only if it returns 200.
- `public/share/` holds the pictures shown when a page is shared. After changing the studio name or
  tagline, or an app's name, tagline, caption or card picture, run `npm run share-images` and commit
  `public/share/` and `scripts/share-images.json`; a unit test fails until you do, which also stops a
  deploy. Run it on a Mac, so the text is set in the same font.
- The workflow needs one GitHub Actions secret: `CLOUDFLARE_API_TOKEN` (Edit Cloudflare
  Workers template, scoped to this account and the crivac.com zone).
- The forms send through Web3Forms with the public key `PUBLIC_WEB3FORMS_KEY` (Astro exposes only
  `PUBLIC_` names to the browser), set in the workflow's build step. A build without it stops.
- The site moved off SiteGround in Nov 2026. The old `SSH_*` / `REMOTE_PATH` secrets are unused.

## Design system
**"Crivac Creations" is the default design system for crivac.com, including the current overhaul.**
Use it for every new or changed page, section and component. Don't start from another look, a template
or stock shadcn/ui styling unless David asks for one.

1. Before design work, read `design-system/project/README.md` (the brand book), then the README of each
   component you use in `design-system/project/components/`. Follow their rules.
2. Use its tokens, components, icons and voice. If the overhaul needs something it lacks, say so, then
   add it to `design-system/` and the site in the same pull request.
3. Run `npm run check` in `design-system/`. It shows where the site and the design system differ.

The source is in `design-system/`; its README covers commands and updates. The same system is a private
Claude artifact, so after changing `design-system/`, update the artifact too. This folder isn't deployed:
`tsconfig.json` and the `@source not` line in `components/styles/globals.css` keep it out of the site build.

## Editing on the go
This repo is connected to Claude Code on the web (claude.ai/code). From a phone or browser:
describe the change, let Claude commit to `main`, and the deploy pipeline publishes it.

## Notes
- `dist/`, `logs/`, `webstats/`, `public_html/` are build/server artifacts and are gitignored —
  don't commit them. CI regenerates `dist/` on each deploy.
