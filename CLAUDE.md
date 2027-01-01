# crivac.com — Portfolio

Personal portfolio for David Crivac, live at **https://crivac.com** (www.crivac.com redirects there).

## Stack
- **Vite 8 + React 18 + TypeScript**, Tailwind CSS v4, shadcn/ui, framer-motion.
- Single-page scroll site — **no client-side router**. All sections render in `App.tsx`.

## How to edit content (most common task)

The site is plain text inside React components in `components/`. To change wording, links,
or projects, edit these files — no build step needed to find the text:

| What you want to change | File | What to look for |
|---|---|---|
| Name, rotating job titles, hero social links | `components/HeroSection.tsx` | the `titles` array; `Github`/`Linkedin`/`Mail` links |
| Bio / about text | `components/AboutSection.tsx` | the paragraph text |
| Skills list | `components/SkillsSection.tsx` | the skills data arrays |
| **Projects** (add/edit/reorder) | `components/ProjectsSection.tsx` | the `projects` array — each item has `title`, `description`, `image`, `technologies`, `github`, `live`, `featured` |
| Contact email / links | `components/ContactSection.tsx` | contact data |
| Nav menu / logo | `components/Navigation.tsx` | nav items |

To **add a project**, copy an existing object in the `projects` array in
`components/ProjectsSection.tsx` and edit its fields. Set `featured: true` to put it in the
top "Featured Projects" grid.

## Run locally
```bash
npm install        # first time only
npm run dev        # local dev server with hot reload
npm run build      # production build -> dist/  (tsc && vite build)
npm run preview    # serve the built dist/ locally
npm run format     # prettier
```

## Deploy (automatic)

**Push to `main` → it goes live automatically.** No manual steps.

crivac.com is served by the Cloudflare Worker `crivac-site` (custom domains `crivac.com` and
`www.crivac.com`; the Worker 301s www to crivac.com).
`.github/workflows/deploy.yml` runs on every push to `main`: it builds the site and runs
`wrangler deploy`, which uploads `dist/` as the Worker's static assets plus `workers/site.js`.
Pull requests only build, so a broken build shows up before merge.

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
- `public/404.html` is the not-found page (`not_found_handling: "404-page"` in `wrangler.jsonc`).
- `public/_redirects` sends the old `/yp2.html` to Yard Picker Pro's own domain.
- `public/robots.txt` and `public/sitemap.xml` are for Google. The site is one page, so the
  sitemap lists only `https://crivac.com/`. Add a URL there only for a real page that returns 200.
- The workflow needs one GitHub Actions secret: `CLOUDFLARE_API_TOKEN` (Edit Cloudflare
  Workers template, scoped to this account and the crivac.com zone).
- The contact form sends through Web3Forms with the public key `VITE_WEB3FORMS_KEY`, set in the workflow's
  build step. A build without it ships a form that always fails to send.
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
