# Crivac Creations studio site: design

Date: 2027-01-01. Status: approved by David 2027-01-01.

## Intent

Turn crivac.com from a developer portfolio into the home of Crivac Creations, a one-person studio
making quality apps and games with Claude's help. The apps are the attraction; David appears as the
founder.

David asked for: the studio change, the name, showing that the apps are made with Claude, a focus on
quality apps and games, and the lineup below. Assumed, not stated: the site's main job is getting
people to use the apps, so availability for hire goes.

## Goals

- A visitor can tell within one screen what the studio makes and which app they can get today.
- Every app has its own address, with one clear action.
- Status is honest. One finished app and several in progress should look deliberate, not empty.
- Changing an app's status, price or button is an edit to one file.

## Non-goals

- Work on the apps themselves. Each is its own project.
- Accounts, payments or downloads hosted here. Apps sell through their own sites and stores.
- A blog, a CMS, a light theme, a logo, or analytics of our own. (Cloudflare adds Web Analytics, a bot check
  and a script for AI agents to the live pages; `/privacy` says so.)

## Anti-goals

- Reading as a résumé.
- Listing unfinished work to look bigger.
- Implying that Anthropic endorses or is a partner in the studio.

## Lineup

| App | Status | Place | Main action |
|---|---|---|---|
| Clipso | Shipped | Home, lead | Get Clipso: clipso.app |
| QuickRoute | In development | Home, featured | Email Me When It's Ready |
| Blackjack (working title "Velvet 21") | In development | Home, featured | Email Me When It's Ready |
| Yard Picker Pro | Beta | Home, compact | Try It: yardpicker.crivac.com |
| PDFtoExcel Pro | In development | Home, compact | Email Me When It's Ready |

Nothing else appears. Metric Pulse, AI SEO Writer and the portfolio entry are removed.

The blackjack game is described as free play with a strategy trainer. Nothing on the site mentions
or shows coins with cash value, a store or redemption.

## Pages

| Address | Page |
|---|---|
| `/` | Home |
| `/apps/clipso`, `/apps/quickroute`, `/apps/blackjack`, `/apps/yard-picker-pro`, `/apps/pdftoexcel-pro` | One per app |
| `/how-i-build` | How David and Claude work |
| `/about` | David, in a few sentences |
| `/contact` | Support and general questions |
| `/privacy` | What the two forms and Cloudflare collect |

Nav: Apps (to the home page list), How I Build, About, Contact.

### Home

```
Crivac Creations              Apps  How I Build  About  Contact

                     Crivac Creations
          Quality apps and games, built with Claude.
                       [ Get Clipso ]

  Clipso  (Shipped)
  +-------------------------------+  Keeps what you copy and
  |          screenshot           |  helps you find it later.
  +-------------------------------+  Learn More

  In the Works
  +- QuickRoute ------+  +- Blackjack -------+
  | In development    |  | In development    |
  +-------------------+  +-------------------+

  More from the Studio
  +- Yard Picker Pro -+  +- PDFtoExcel Pro --+
  | Beta              |  | In development    |
  +-------------------+  +-------------------+

  How I Build: three lines and a link
  Footer: support email, GitHub, privacy, Claude note
```

"Get Clipso" is the page's one gradient button.

### App page

```
< Apps
QuickRoute  (In development)
Puts a driver's delivery stops in the fastest order.
[ Email Me When It's Ready ]          iPhone · Android

screenshots
What it does      three or four short points
How it works      one paragraph, naming the method
Details           price · privacy policy · support · source
Made with Claude  one line, linking to How I Build
```

The main action is that page's one gradient button. Details rows with nothing to show are left out.

- Price: Clipso is free, with Pro at $7.99 a year or $29.99 once. Smart search is a Pro feature and
  the copy must say so. Yard Picker Pro has 5 free analyses a month. The others show no price.
- Privacy: Clipso (`https://clipso.app/privacy-policy.html`), Yard Picker Pro
  (`https://yardpicker.crivac.com/privacy.html`), QuickRoute (`/quickroute/privacy`).
- Source: Clipso, Yard Picker Pro and PDFtoExcel Pro link to GitHub. The QuickRoute and blackjack
  repos are private, so no link. Say "Source on GitHub", not "open source", for Clipso.

### How I Build

Covers what David decides, what Claude does, and how work is checked, using only examples that exist
in the repos (test suites, code review on pull requests). David confirms every claim before launch.
Each app page says "Made with Claude" in text. No Anthropic or Claude logo. The footer says: "Claude
is made by Anthropic. Crivac Creations is independent and not affiliated with Anthropic."

### Forms

- Contact: the current form and its Web3Forms delivery, moved to `/contact`.
- "Email Me When It's Ready": one email field, sent through the same service with the app's name in
  the subject. Requests land in David's inbox; there is no list or automatic sending. Both forms
  keep validation, loading, success and failure states, and add a hidden spam-trap field.
- `/privacy` says what is collected, that Web3Forms delivers it, what Cloudflare adds to the pages, and how to
  ask for deletion.
- The phone number is removed from the site.

## Look

Use the existing Crivac Creations design system (`design-system/`) as it stands: dark only, emerald
accent, system type, text wordmark, Lucide icons, real screenshots, first-person voice. Its rules win
over the earlier idea of a new identity.

Changes needed to it:

- `StatusBadge`: add `Beta`, always with the word shown. Shipped and In development stay.
- `Hero`: accept the studio name and a fixed tagline in place of the greeting and rotating titles.
- `NavBar`: real page links with a current-page state, in place of scroll buttons.
- New: `AppPageHeader`, `DetailsList`, `NotifyForm`. Built from existing tokens.
- App color appears only in app icons and screenshots, never in surfaces or controls.

The site leads and the kit follows, as its README says. Start from the prop-driven versions in
`design-system/src/parts.tsx`, put the site's copies in `components/`, and sync the kit, its checks
and the artifact last. `design-system/scripts/check.mjs` looks for text that will be gone ("View My
Work"), so it changes in that step.

## Approaches

1. **Static pages with Astro, reusing the React components (chosen).** Real HTML per page, little
   JavaScript, and the design system's components carry over. Costs a build tool change.
2. Keep the current Vite build and add a prerender script. No new framework, but the routing and
   prerendering would be ours to maintain.
3. Keep the single-page app and add a client-side router. Least change, but shared links and search
   engines get an empty shell, which defeats having a page per app.

David approved keeping the hosting and moving to real pages. Choosing Astro is the builder's call.

## Constraints

- **Hosting stays:** Worker `crivac-site`, same account, both custom domains, deploy on push to
  `main`. `run_worker_first` and `not_found_handling: "404-page"` stay. No Cloudflare adapter is
  needed for a static build.
- **`workers/site.js` does not change.** `/ebay-deletion.php` must keep answering GET and POST.
- **These addresses keep working:** `/quickroute/privacy` (linked from the QuickRoute app; keep
  `public/quickroute/privacy.html` as is), `/yp2.html` redirect, `/projects/*.webp`, and the www
  redirect.
- **File-style output** (`build.format: 'file'`), so page addresses have no trailing slash.
- **Content is visible without JavaScript.** The kit's `Reveal` and `Hero` start at zero opacity and
  would stay hidden if not hydrated. Entrance motion must only hide content once a script is running,
  and must respect Reduce Motion.
- **Form key:** Astro exposes `PUBLIC_*` to browser code, not `VITE_*`. Rename the variable in the
  code, `.env.example` and `deploy.yml`, and make the build fail if it is missing.
- **Sitemap** stays at `/sitemap.xml` and includes `/quickroute/privacy`.
- **Design system paths:** `components/ui`, `components/figma` and `components/styles/globals.css`
  stay where they are, since the kit's bundler reads them.
- **Versions checked 2027-01-01:** Astro 7.5.8 uses Vite 8; `@astrojs/react` 7.1.13 supports React 18.
- App data lives in one typed file. The home page, app pages and sitemap read from it.
- Update `CLAUDE.md`'s editing guide to match.

## Pictures needed

One 1200x600 picture per app exists for all but blackjack. Needed, as real captures:

- Clipso: two or three more from the current release.
- QuickRoute and Yard Picker Pro: two or three more each.
- PDFtoExcel Pro: a before-and-after of one sample PDF.
- Blackjack: the table and the trainer, showing no store, redemption or coins with cash value.
- One 1200x630 share image for the studio and one per app.

Use sample data only. If blackjack's pictures are not ready, its card launches without one.

## Done when

- Every address in Pages returns 200 with its own title, description and share image.
- The addresses under Constraints respond as they do today, and an unknown address returns 404.
- The eBay route answers a GET without a code with 400, and a POST with 204.
- One real message from each form reaches the inbox.
- Every page reads fully with JavaScript off, and nothing moves with Reduce Motion on.
- Pages work at phone, tablet and desktop widths and by keyboard, with no serious accessibility
  findings from an automated check.
- David has reviewed the whole site locally and approved the copy.

Merging to `main` publishes the site, so it waits for David's explicit go-ahead.

## Left to the builder

Exact copy (David approves it), component file layout, test tooling, and how share images are made.
