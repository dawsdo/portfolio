<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# Portfolio — repo guide

Dawson Do's personal portfolio. Next.js 16 (App Router), React 19, TypeScript (strict),
Tailwind CSS v4, Framer Motion. Deployed to Vercel.

## Commands

```bash
npm run dev        # dev server on :3000
npm run build      # production build
npm run typecheck  # tsc --noEmit
npm run lint       # eslint (flat config, eslint-config-next)
npm test           # node:test unit tests (src/**/*.test.mjs; Node strips TS types on import, so tested modules use relative imports, not @/)
npm run quote      # create today's Journal entry, content/journal/YYYY-MM-DD.mdx (refuses if today has an entry)
npm run smoke      # after `npm run build`: starts `next start`, checks /, /journal, the newest day, each case study (200) and a missing slug (404). Not in CI yet
pre-commit run --all-files   # gitleaks + hygiene + tsc + eslint
```

Pre-commit hooks run tsc and eslint on every commit touching .ts/.tsx. Fix root causes;
targeted, commented rule exceptions are acceptable for deliberate patterns.

## Architecture

- `src/app/` — App Router routes: the single-page home, `/projects/[slug]` MDX case
  studies, and a custom 404 (`Terminal404`). `redirects()` in `next.config.ts` sends
  /about, /projects, /experience and /contact to home anchors, and /projects/drone to
  /projects/collision-cv.
- Journal (DESIGN.md + CONTENT.md "Journal"): `src/lib/journal.ts` is the loader. It
  reads `content/journal/*.mdx` (never `drafts/`), parses frontmatter with
  next-mdx-remote's `compileMDX`, fails the build on any broken rule and prints the
  warnings. `parseEntries()` is pure and unit-tested (`journal.test.mjs`);
  `loadJournal()` adds the filesystem (cached per build, re-read in dev). One entry
  per date, filename = date; the loader also computes each entry's excerpt, hover
  preview and `##` topics at build time. `remarkHeadingIds` (journal.ts) gives headings
  their ids and runs in both the loader and the day page, so they always agree. Routes:
  `src/app/journal/page.tsx` (list; older months fold into `<details>`, and
  `OpenHashTarget.tsx` opens the one a `#hash` points into; `ReadPreview.tsx` is the
  "Read →" hover card) and `src/app/journal/[date]/page.tsx` (every day; MDX components
  shared with case studies via `src/components/mdx.tsx`, heading "#" anchors included;
  case studies run `remarkHeadingIds` too). The root layout passes `menuJournal()` to
  the menu: the top line quote and day titles for search. No folder or no entries is fine.
  `scripts/quote.mjs` backs `npm run quote`.
- `src/components/Menu.tsx` — the menu (DESIGN.md "The menu"), mounted once in
  `layout.tsx` so ⌘K / Ctrl+K works on every page. Native modal `<dialog>`
  (showModal gives the focus trap and Escape), placed below whichever trigger shows;
  holds the "Leave a message" form, posted to `src/lib/formspree.ts`. Two triggers,
  both marked `data-menu-trigger`, one visible at a time (globals.css): the hanging
  envelope (`MenuEnvelope.tsx`, damped string swing) on wide fine-pointer screens, the
  header "Menu" button (`Nav.tsx`) everywhere else. `src/lib/menu.ts` is the glue:
  window events for "open" (header button) and "nudge" (drum accents in `Lions.tsx`),
  plus `visibleMenuTrigger()`. Without JS neither trigger shows: phones get a plain
  `<details>` link dropdown, wider screens keep the nav links, and the footer mailto
  replaces the form.
- `src/lib/tet.ts` — Tết season check (pure, tested in `tet.test.mjs`) over the
  hand-checked dates in `profile.ts`. In `npm run dev`, add `?tet` to any URL to preview
  the season; production builds ignore it.
- `src/data/` — code-side copies of CONTENT.md's facts (`profile.ts`, `projects.ts`,
  `experience.ts`, `skills.ts`, `book.ts`) shared by UI components; they must match
  CONTENT.md, the source of the short copy. Add new facts to CONTENT.md first, then
  mirror them here; never inline them in components. `projects.ts` holds the
  case-study slug list/order; adding a project means adding its slug there
  plus `content/projects/<slug>.json` + `.mdx`. The route has `dynamicParams = false`:
  an unlisted slug, or a listed one missing either file, is the 404. The loader is
  `src/lib/case-study.ts` (`loadCaseStudy(slug, PROJECT_SLUGS)`, null → `notFound()`;
  tested in `case-study.test.mjs`, which also checks every listed slug loads).
- `Footer` takes the page's column class (`CASE_STUDY_COLUMN` / `JOURNAL_DAY_COLUMN`
  in `ui.tsx`, default 880px), the same one the page's `<main>` uses, so they line up.
- `content/projects/*.json` + `.mdx` — project card data and case-study content.
- `next.config.ts` — security headers (HSTS, X-Frame-Options DENY, nosniff,
  Referrer-Policy, Permissions-Policy). No CSP by design: Next inline scripts +
  framer-motion inline styles would force 'unsafe-inline', and the site has no
  user-generated content or dangerouslySetInnerHTML.

## Conventions

- **Design system**: DESIGN.md at repo root is the source of truth for the look — read
  it before UI work. The Paper & Ink redesign replaces the old dark Linear-style design.
  Don't use the frontend-design skill; DESIGN.md is final.
- **Content**: CONTENT.md is the source for the site's short copy (home page, cards,
  menus, captions); each case study's `content/projects/<slug>.mdx` is written by Dawson
  and is the source for that project's long-form details. Never invent facts; if one is
  missing, leave a visible `[placeholder]`.
- **Motion**: curves and durations per DESIGN.md, imported from `src/lib/motion.ts`
  (never copy an easing constant). Every animated element respects
  `prefers-reduced-motion` (framer's `useReducedMotion()` or a matchMedia guard) — this
  is a hard requirement, not a preference.
- **A11y**: WCAG AA minimum. Focus traps + focus restore on dialogs, `aria-hidden` on
  decorative SVGs, real `<button>`s, `next/image` with alt text. Preserve this bar.
- **Secrets**: No secrets currently. Any future secret (e.g. a Spotify token for the
  listening line) stays server-side only, in `.env.local` (gitignored) and Vercel
  environment variables, and is never exposed to client components.
- Tailwind v4: CSS-first config in `src/app/globals.css` (`@theme` block). There is no
  tailwind.config.js — don't create one.

## Backlog (reviewed 2026-07, P0 items done)

| Pri | Item |
|-----|------|
| P1 | Root `metadataBase` + OpenGraph/Twitter metadata in layout.tsx (needs production domain). When it lands, also build the Journal's `/journal/feed.xml` (RSS, every day) and `sitemap.ts` (`/journal` + each day), specced in DESIGN.md "Journal" — not before |
| P2 | Content-Security-Policy-Report-Only experiment |
| P2 | Optional CI (typecheck + lint + build) |
