# Crivac Creations Studio Site Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the single-page portfolio at crivac.com with a multi-page studio site for five apps.

**Architecture:** Astro builds static HTML into `dist/`; the existing Worker serves it unchanged. Pages are `.astro` files in `src/`. React components stay in `components/` and are hydrated only where they need a script: nav, hero and the two forms. All app facts live in `src/data/apps.ts`.

**Tech Stack:** Astro 7, `@astrojs/react` 7 with React 18, Tailwind CSS 4 through PostCSS, TypeScript, Vitest, Playwright, Wrangler 4.166.0.

**Spec:** `docs/superpowers/specs/2027-01-01-crivac-creations-studio-design.md`

## Global Constraints

- Work in the `studio-site` worktree. Never push to `main`, merge, or run `wrangler deploy` without David's explicit go-ahead.
- This repo is public. Commit no private notes, secrets or personal data.
- Do not change `workers/site.js`, `public/_redirects`, `public/quickroute/privacy.html` or `public/projects/*.webp`.
- In `wrangler.jsonc`, keep the name, account, routes, `run_worker_first: true` and `not_found_handling: "404-page"`.
- Keep `components/ui`, `components/figma` and `components/styles/globals.css` where they are.
- `build.format: 'file'`; page addresses have no trailing slash.
- Look and voice follow `design-system/project/README.md`: dark only, emerald accent, regular weight, Title Case buttons and section titles, first person, no emoji, no logo, one gradient button per page.
- Statuses are exactly `Shipped`, `Beta`, `In development`.
- No Anthropic or Claude logo. Footer text, verbatim: "Claude is made by Anthropic. Crivac Creations is independent and not affiliated with Anthropic."
- Blackjack is free play. Never mention or show coins with cash value, a store or redemption.
- No phone number anywhere on the site.
- Say "Source on GitHub", never "open source", for Clipso.
- All content is readable with JavaScript off. Nothing moves with Reduce Motion on.
- Do not use `ImageWithFallback` or the kit's `Reveal` in pages: both start at zero opacity. Use plain `<img>` with `width`, `height` and `alt`.

## Review Focus

1. Sending fails or the network drops: the typed text stays and the visitor gets the email address. (Task 3)
2. Impatient double click on Send: one message goes out. (Task 3)
3. JavaScript off or blocked: forms still submit through a normal POST, and every page reads in full. (Tasks 3, 7)
4. Someone types or shares `/apps/clipso/` with a trailing slash: it redirects to the page, not a 404. (Task 5)
5. A narrow phone, 320px wide: no sideways scrolling, and the menu opens, closes on Escape, and links work. (Tasks 2, 7)

## Files

| Path | Responsibility |
|---|---|
| `astro.config.mjs` | Build settings, `@` alias, required form key |
| `src/layouts/Page.astro` | Head tags, nav, footer, reveal script |
| `src/data/apps.ts` | Every app fact |
| `src/pages/*` | One file per address, plus `404.astro` and `sitemap.xml.ts` |
| `components/site/*` | The site's own components |
| `lib/web3forms.ts` | Sending either form |
| `tests/unit/*`, `tests/e2e/*` | Vitest and Playwright |
| `scripts/share-images.mjs` | Makes `public/share/*.png` |

Leave the unused primitives in `components/ui` alone.

---

### Task 1: Swap the build to Astro and keep every old address working

**Files:**
- Create: `astro.config.mjs`, `src/layouts/Page.astro`, `src/pages/index.astro`, `src/pages/404.astro`, `playwright.config.ts`, `vitest.config.ts`, `tests/e2e/addresses.spec.ts`, `tests/unit/worker.test.ts`
- Modify: `package.json`, `tsconfig.json`, `.env.example`, `.gitignore`, `.github/workflows/deploy.yml`
- Delete: `index.html`, `main.tsx`, `App.tsx`, `vite.config.ts`, `tsconfig.node.json`, `vite-env.d.ts`, `public/404.html`, `components/{Navigation,HeroSection,AboutSection,SkillsSection,ProjectsSection}.tsx`

**Interfaces:**
- Produces: `Page.astro` with props `{ title: string; description: string; path: string; shareImage?: string; noindex?: boolean }` and a default slot. Scripts `dev` (`astro dev`), `build` (`astro check && astro build`), `preview` (`wrangler dev --port 8788`), `test` (`vitest run`), `test:e2e` (`playwright test`).

- [ ] **Step 1: Install.** Add `astro@^7.5.8`, `@astrojs/react@^7.1.13`; dev: `@astrojs/check`, `vitest`, `@playwright/test`, `wrangler@4.166.0`. Remove `vite` and `@vitejs/plugin-react`. Run `npx playwright install chromium`.

- [ ] **Step 2: Write the failing address test.** `playwright.config.ts` starts `npm run preview` as `webServer` at `http://localhost:8788`; it tests the existing build, so `npm run build` runs first. Use `request` with `maxRedirects: 0`.

```ts
const cases = [
  ['/', 200],
  ['/quickroute/privacy', 200],
  ['/quickroute/privacy.html', 307, '/quickroute/privacy'],
  ['/yp2.html', 301, 'https://yardpicker.crivac.com/yp2.html'],
  ['/projects/clipso.webp', 200],
  ['/robots.txt', 200],
  ['/no-such-page', 404],
  ['/ebay-deletion.php', 400],
]
// each: status matches; when a third value is given, the location header ends with it
// plus: POST /ebay-deletion.php with {} -> 204
// plus: the 404 body contains "This page doesn't exist"
```

- [ ] **Step 3: Write the Worker test.** Import `workers/site.js` in `tests/unit/worker.test.ts` with a stub `ASSETS`. Assert that `https://www.crivac.com/apps/clipso?x=1` returns 301 to `https://crivac.com/apps/clipso?x=1`. This passes straight away; it guards the redirect.

- [ ] **Step 4: Run `npm run build`.** Expected: FAIL, no Astro config or pages.

- [ ] **Step 5: Configure.**
  - `astro.config.mjs`: `site: 'https://crivac.com'`, `build: { format: 'file' }`, `integrations: [react()]`, Vite alias `@` to the repo root, and `env.schema` with `PUBLIC_WEB3FORMS_KEY: envField.string({ context: 'client', access: 'public', length: 36 })`. A missing or placeholder key then stops the build.
  - `tsconfig.json`: extend `astro/tsconfigs/strict`; keep `jsx: react-jsx`, the `@/*` path and the unused-code checks; exclude `dist` and `design-system`.
  - Rename `VITE_WEB3FORMS_KEY` to `PUBLIC_WEB3FORMS_KEY` in `.env.example` and `deploy.yml`, keeping the value. Make a local `.env` (git-ignored) with that same public key.
  - Add `.astro/`, `.wrangler/`, `test-results/` and `playwright-report/` to `.gitignore`.
  - `deploy.yml`: run `npm test` after the build. On pull requests only, also install Chromium and run `npm run test:e2e`. Leave the deploy step alone.

- [ ] **Step 6: Write `Page.astro`, a one-heading `index.astro` and `404.astro`.** `<html lang="en" class="dark scheme-dark">`, `<body class="bg-black text-white">`, import `globals.css`. Head: title, description, canonical (`https://crivac.com` + path), Open Graph and Twitter tags, favicon. The 404 keeps today's wording and sets `noindex`.

- [ ] **Step 7: Run `npm run build && npm test && npm run test:e2e`.** Expected: PASS.

- [ ] **Step 8: Check the key guard.** Run `PUBLIC_WEB3FORMS_KEY= npm run build`. Expected: FAIL naming `PUBLIC_WEB3FORMS_KEY`.

- [ ] **Step 9: Commit** "Build the site with Astro".

---

### Task 2: Shared components and page frame

**Files:**
- Create: `components/site/{NavBar,Hero}.tsx`, `components/site/{StatusBadge,SectionHeading,ButtonLink,Footer,Reveal}.astro`, `tests/e2e/frame.spec.ts`
- Modify: `src/layouts/Page.astro`, `src/pages/index.astro`, `components/styles/globals.css`

**Interfaces:**
- Produces:
  - `NavBar({ brand: string; items: { label: string; href: string }[]; current: string })`, hydrated with `client:load`
  - `Hero({ name: string; tagline: string; children })`, `client:load`
  - `StatusBadge { status: AppStatus }`, `SectionHeading { title; lead?; id? }`, `ButtonLink { href; variant: 'gradient' | 'solid' | 'outline' }`, `Reveal { delay?: number }`, `Footer`

Start from the matching parts in `design-system/src/parts.tsx` and keep their classes.

- [ ] **Step 1: Write failing tests.**

```ts
// desktop: nav links are Apps -> /#apps, How I Build -> /how-i-build, About -> /about, Contact -> /contact
// the current page's link has aria-current="page"
// 320px: 'Open menu' shows the four links; Escape closes it; focus returns to the menu button
// footer contains the exact Anthropic sentence, mailto:admin@crivac.com, https://github.com/dcrivac,
//   /privacy, and the same four nav links (the menu needs a script; the footer does not)
// JavaScript off: the h1 and the tagline are visible
// Reduce Motion on: document.getAnimations() is empty after load
```

- [ ] **Step 2: Run `npm run build && npm run test:e2e -- frame`.** Expected: FAIL.

- [ ] **Step 3: Implement.**
  - `NavBar`: links instead of buttons; gradient underline also on the current page; brand links to `/`.
  - `Hero`: drop the greeting, rotating titles and scroll arrow. Keep the wash, shimmer, particles and cursor light. Create particles after mount, because random positions in the server HTML would not match the browser's.
  - `StatusBadge`: `Beta` uses `border-purple-400/40 bg-purple-400/15 text-purple-300`. Measure its contrast; it needs 4.5:1.
  - `Reveal`: a plain wrapper with `data-reveal`. An inline head script adds `js` to `<html>`. CSS hides `[data-reveal]` only under `.js` and `prefers-reduced-motion: no-preference`. An IntersectionObserver in `Page.astro` shows each block once (30px up, 0.8s). If the observer is missing, show everything.

- [ ] **Step 4: Run the same command.** Expected: PASS. **Step 5: Commit** "Add the studio page frame".

---

### Task 3: Forms, contact page and privacy page

**Files:**
- Create: `lib/web3forms.ts`, `components/site/{ContactForm,NotifyForm}.tsx`, `src/pages/contact.astro`, `src/pages/privacy.astro`, `src/pages/dev-notify.astro`, `tests/unit/web3forms.test.ts`, `tests/e2e/forms.spec.ts`
- Delete: `components/ContactSection.tsx`, `CONTACT_FORM_SETUP.md`

**Interfaces:**
- Produces:
  - `sendForm(accessKey: string, fields: Record<string, string>): Promise<{ ok: true } | { ok: false }>`; never throws
  - `ContactForm({ accessKey: string })`, `NotifyForm({ accessKey: string; appName: string })`, both `client:load`; pages pass the key from `astro:env/client`

- [ ] **Step 1: Write failing unit tests** with a stubbed `fetch`.

```ts
// posts JSON to https://api.web3forms.com/submit including access_key and the fields
// {success:true} -> {ok:true}; {success:false} -> {ok:false}
// rejected fetch -> {ok:false}; non-JSON body -> {ok:false}
```

- [ ] **Step 2: Write failing page tests.** Intercept `api.web3forms.com`; never send for real.

```ts
// contact: empty submit shows 'Please enter a valid email address' and sends nothing
// contact: valid submit sends subject, message, from_name 'Crivac.com Contact Form'; success text shows; fields clear
// contact: failure keeps every typed value and shows admin@crivac.com
// contact: double click while the reply is delayed sends exactly one request
// contact: the subject is prefilled from ?subject=Clipso
// both: '  me@example.com ' is sent as 'me@example.com'
// both, JavaScript off: form has method=post, action=https://api.web3forms.com/submit and a hidden access_key
// both: a visually hidden 'botcheck' checkbox exists, is out of the tab order, and its value is sent
// privacy page contains 'Web3Forms' and mailto:admin@crivac.com
// no page source contains 'tel:'
```

- [ ] **Step 3: Run both suites.** Expected: FAIL.

- [ ] **Step 4: Implement.** Keep the current contact fields, limits and messages from `ContactSection.tsx`, and the kit's `FormField` markup. `NotifyForm` has one email field, a solid "Notify Me" button, and sends subject `Notify me: <appName>`. Show results in the page in an `aria-live="polite"` region, not a toast. Check Web3Forms' docs for the `botcheck` field name before using it. Mount `NotifyForm` on a temporary `src/pages/dev-notify.astro` so it can be tested; Task 5 removes it and points those tests at `/apps/quickroute`.

- [ ] **Step 5: Write the privacy page.** It covers both forms: name, email, subject and message, or email and app name; used only to reply or to say an app is ready; delivered by Web3Forms to David's inbox; email to have it deleted; no ads and no analytics of my own, and what Cloudflare adds to the pages.

- [ ] **Step 6: Run both suites.** Expected: PASS. **Step 7: Commit** "Add contact and notify forms".

---

### Task 4: App data

**Files:** Create `src/data/apps.ts`, `tests/unit/apps.test.ts`

**Interfaces:**
- Produces:

```ts
export type AppStatus = 'Shipped' | 'Beta' | 'In development'
export type AppAction = { kind: 'link'; label: string; href: string } | { kind: 'notify' }
export interface AppImage { src: string; alt: string; width: number; height: number }
export interface StudioApp {
  slug: string; name: string; status: AppStatus
  placement: 'lead' | 'featured' | 'compact'
  platforms: string[]; tagline: string; points: string[]; how: string
  action: AppAction; price?: string; privacyUrl?: string; sourceUrl?: string
  images: AppImage[]; claude: string
}
export const apps: StudioApp[]
```

- [ ] **Step 1: Write failing tests.**

```ts
// slugs in order: clipso, quickroute, blackjack, yard-picker-pro, pdftoexcel-pro
// exactly one 'lead', and it is Shipped
// 'In development' apps have action.kind 'notify'; the others have 'link'
// every image file exists in public/ and has alt text
// quickroute and blackjack have no sourceUrl
// every app has 3 or 4 points
// no string in blackjack matches /sweep|redeem|redemption|cash|prize|store/i
// no string in any app matches /open source/i
```

- [ ] **Step 2: Run `npm test`.** Expected: FAIL. **Step 3: Fill in the data** with these values. `points`, `how` and `claude` come from the old cards (`git show origin/main:components/ProjectsSection.tsx`) and each app's repo; include nothing you cannot find there.

| App | Status | Placement | Platforms | Tagline |
|---|---|---|---|---|
| Clipso | Shipped | lead | Mac | Keeps what you copy and helps you find it later. |
| QuickRoute | In development | featured | iPhone, Android | Puts a driver's delivery stops in the fastest order. |
| Velvet 21 (slug `blackjack`) | In development | featured | (empty) | Free-play blackjack that teaches you the right move, and why. |
| Yard Picker Pro | Beta | compact | Web | Tells junkyard pickers which cars and parts are worth pulling. |
| PDFtoExcel Pro | In development | compact | Mac | Turns tables in PDFs, even scans, into Excel files. |

| App | Action | Price | Privacy | Source |
|---|---|---|---|---|
| Clipso | Get Clipso, `https://clipso.app/` | Free. Pro is $7.99 a year or $29.99 once. | `https://clipso.app/privacy-policy.html` | `https://github.com/dcrivac/Clipso` |
| QuickRoute | notify | | `/quickroute/privacy` | |
| Velvet 21 | notify | | | |
| Yard Picker Pro | Try It, `https://yardpicker.crivac.com/` | 5 free analyses a month | `https://yardpicker.crivac.com/privacy.html` | `https://github.com/dcrivac/yard-picker-pro` |
| PDFtoExcel Pro | notify | | | `https://github.com/dcrivac/PDFtoExcel-SPM` |

  Clipso's copy says smart search needs Pro. Yard Picker Pro's says it is not affiliated with LKQ, Pick Your Part or eBay. Velvet 21 is a working title: confirm it with David before release. It starts with no images.

- [ ] **Step 4: Run `npm test`.** Expected: PASS. **Step 5: Commit** "Add the app lineup".

---

### Task 5: Home page and app pages

**Files:**
- Create: `components/site/{AppCard,AppPageHeader,DetailsList}.astro`, `src/pages/apps/[slug].astro`, `tests/e2e/pages.spec.ts`
- Modify: `src/pages/index.astro`, `tests/e2e/forms.spec.ts`; delete `src/pages/dev-notify.astro`

**Interfaces:**
- Consumes: `apps` and types (Task 4); `NotifyForm` (Task 3); frame components (Task 2)
- Produces: `AppCard { app: StudioApp; variant: 'lead' | 'featured' | 'compact' }`

- [ ] **Step 1: Write failing tests.**

```ts
// home: h1 'Crivac Creations'; headings 'In the Works', 'More from the Studio', 'How I Build' in order
// home: cards appear in data order, each with its status word and a link to /apps/<slug>
// home: 'Get Clipso' goes to https://clipso.app/
// home and every app page: exactly one [data-variant=gradient]
// home: #apps exists
// each app page: 200, h1 is the app name, status and tagline visible, unique <title>
// notify apps: gradient button 'Email Me When It's Ready' goes to #notify, where the form is
// Yard Picker Pro: 'Try It' goes to https://yardpicker.crivac.com/
// blackjack: renders with no <img> and no empty picture box; Details shows only Support
// /apps/clipso/ redirects to /apps/clipso
```

- [ ] **Step 2: Run `npm run build && npm run test:e2e -- pages`.** Expected: FAIL.

- [ ] **Step 3: Implement** to the spec's two sketches. Tagline under the studio name, verbatim: "Quality apps and games, built with Claude." Cards use the kit's `ProjectCard` classes, with the lift done in CSS under `motion-safe:`. The card title is the link and its `::after` covers the card. `DetailsList` takes `{ label; value; href? }[]` and skips missing rows; Support is `/contact?subject=<app name>`. The "Made with Claude" section shows `app.claude` and links to `/how-i-build`.

- [ ] **Step 4: Run the same command.** Expected: PASS. **Step 5: Commit** "Add home and app pages".

---

### Task 6: How I Build and About

**Files:** Create `src/pages/how-i-build.astro`, `src/pages/about.astro`; modify `tests/e2e/pages.spec.ts`

- [ ] **Step 1: Write failing tests.** Both return 200 with unique titles. `/how-i-build` has the headings "What I Decide", "What Claude Does", "How It Gets Checked". `/about` contains "San Diego" and does not match `/freelance|full-time|available for/i`.

- [ ] **Step 2: Run them.** Expected: FAIL.

- [ ] **Step 3: Draft the pages** in first person, about 250 words and 100 words. Use only facts you can point to: QuickRoute and Velvet 21 have automated test suites (run them and use today's counts, or give no number); Claude reviews pull requests through this repo's `claude-code-review.yml`. Do not claim security audits, user numbers, or that Claude wrote everything.

- [ ] **Step 4: Run them.** Expected: PASS. **Step 5: Commit** "Add How I Build and About". List every factual claim for David to confirm in Task 9.

---

### Task 7: Search, sharing and whole-site checks

**Files:** Create `src/pages/sitemap.xml.ts`, `scripts/share-images.mjs`, `public/share/*.png`, `tests/e2e/site.spec.ts`; modify `public/robots.txt` (comment only), `Page.astro`; delete `public/sitemap.xml`; add dev dependency `@axe-core/playwright`

- [ ] **Step 1: Write failing tests** that loop over every address in the sitemap.

```ts
// sitemap lists /, five /apps/*, /how-i-build, /about, /contact, /privacy, /quickroute/privacy; no others
// each page except /quickroute/privacy:
//   unique title and description; canonical equals its address; og:image returns 200
//   axe finds no serious or critical issue
//   no horizontal scroll at 320, 768 and 1280
//   JavaScript off: every h1, h2 and p in <main> has opacity 1
//   Reduce Motion: no running animations
// every internal link on every page returns 200
```

- [ ] **Step 2: Run them.** Expected: FAIL. **Step 3: Implement.** The sitemap reads `apps`. The share script renders 1200x630 pictures with Playwright: name, tagline, and the app's first image when it has one, in the kit's colors. Files are `public/share/studio.png` and `public/share/<slug>.png`. Never create `/og-image.png`.

- [ ] **Step 4: Run `npm run build && npm test && npm run test:e2e`.** Expected: PASS. **Step 5: Commit** "Add sitemap, share images and site checks".

---

### Task 8: Real pictures

**Files:** Create `public/apps/<slug>/*.webp`; modify `src/data/apps.ts`

- [ ] **Step 1: Capture** the spec's "Pictures needed" list from running apps with sample data, 1200x600 for card images. Existing `public/projects/*.webp` stay as first images. Do not use Clipso's `assets/screenshot-*.svg`; they are drawings, not captures.
- [ ] **Step 2: Inspect every picture at full size** for real names, addresses, emails, keys and license codes. For blackjack, use the trainer, and the table only if nothing about coins, a store or redemption is visible.
- [ ] **Step 3: Add them to the data** with alt text that says what is shown. Rerun the share script.
- [ ] **Step 4: Run all suites.** Expected: PASS. **Step 5: Commit** "Add app screenshots".

If an app cannot be run, keep its existing picture, tell David which shots are missing, and move on.

---

### Task 9: Editing guide and David's review

**Files:** Modify `CLAUDE.md`, `SECURITY.md` if it describes the old site

- [ ] **Step 1: Rewrite `CLAUDE.md`'s** intro, stack, editing table, run commands, sitemap note and form key name. Keep the hosting, eBay and design system sections. "Launch an app" is an edit to `status` and `action` in `src/data/apps.ts`.
- [ ] **Step 2: Run everything from clean:** `rm -rf dist && npm ci && npm run build && npm test && npm run test:e2e`. Expected: PASS.
- [ ] **Step 3: Commit** "Update the editing guide".
- [ ] **Step 4: Stop for David.** Start `npm run preview` and give him the address, full-page phone and desktop pictures, the claims from Task 6, any missing pictures, and the blackjack name question. Apply his changes.
- [ ] **Step 5: With his yes, send one real message from each form.** He confirms both arrived.

---

### Task 10: Bring the design system up to date

**Files:** Modify `design-system/src/{parts,index}.tsx`, `design-system/project/**`, `design-system/scripts/{check,browser,tokens}.mjs`

- [ ] **Step 1: Update the parts** to match `components/site`: Beta status, new Hero and NavBar, and new `AppPageHeader`, `DetailsList`, `NotifyForm` with a README and preview each. Update the brand book's statuses, studio wording and icon list.
- [ ] **Step 2: Fix the checks.** `browser.mjs` must serve `/contact` from `dist/contact.html`. In `check.mjs`, point the gradient button at home, the solid button and field at `/contact`, and the nav pair at links. Drop pairs the site no longer shows.
- [ ] **Step 3: In `design-system/`, run `npm ci && npm run build && npm run render && npm run check`.** Expected: every line `ok`. Look at `shots/`.
- [ ] **Step 4: Commit** "Sync the design system with the studio site".
- [ ] **Step 5: With David's yes, update the private artifact** following `design-system/README.md`. Keep its link out of this repo.

---

### Task 11: Release

- [ ] **Step 1: Ask David for an explicit go-ahead to publish.** Do not continue without it.
- [ ] **Step 2: Push `studio-site` and open a pull request.** Wait for its checks.
- [ ] **Step 3: After he approves the merge, watch the deploy run finish.**
- [ ] **Step 4: Run the address test against `https://crivac.com`** with a `BASE_URL` override, leaving out the eBay POST, and check `https://www.crivac.com/apps/clipso` redirects. Expected: PASS.
- [ ] **Step 5: If anything fails,** tell David and offer to revert the merge commit, which redeploys the old site.
