<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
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
npm test           # node:test unit tests (src/**/*.test.mjs; Node strips TS types on import)
pre-commit run --all-files   # gitleaks + hygiene + tsc + eslint
```

Pre-commit hooks run tsc and eslint on every commit touching .ts/.tsx. Fix root causes;
targeted, commented rule exceptions are acceptable for deliberate patterns (see the
post-hydration random quote in `src/components/Contact.tsx`).

## Architecture

- `src/app/` — App Router pages: home, about, projects (+ `[slug]` MDX case studies),
  experience, contact, and a custom 404 (`Terminal404`).
- `src/app/api/chat/route.ts` — the only API route: a Claude-Haiku chatbot (Node
  runtime). Validates input (per-message char cap, conversation turn cap), rate-limits
  by IP with an in-memory Map — a documented, deliberate tradeoff for a low-traffic
  site on serverless (resets on cold start, not shared across instances; swap in a KV
  store only if traffic ever justifies it). Its system prompt is assembled at request
  time from `src/data/*.ts` and `content/projects/*.json` so it can't drift from the
  site.
- `src/data/` — single sources of truth (`skills.ts`, `profile.ts`, `projects.ts`)
  shared by UI components and the chatbot prompt. Add new bio/stack facts HERE, not
  inline. `projects.ts` holds the case-study slug list/order; adding a project means
  adding its slug there plus `content/projects/<slug>.json` + `.mdx`.
- `content/projects/*.json` + `.mdx` — project card data and case-study content.
- `next.config.ts` — security headers (HSTS, X-Frame-Options DENY, nosniff,
  Referrer-Policy, Permissions-Policy). No CSP by design: Next inline scripts +
  framer-motion inline styles would force 'unsafe-inline', and the site has no
  user-generated content or dangerouslySetInnerHTML.

## Conventions

- **Design system**: DESIGN.md at repo root governs all visuals — read it before UI
  work. Dark-only, single lavender accent, surface ladder, no drop shadows.
- **Motion**: one easing curve `cubic-bezier(0.16, 1, 0.3, 1)`, 250ms default. Every
  animated element respects `prefers-reduced-motion` (framer's `useReducedMotion()` or
  a matchMedia guard) — this is a hard requirement, not a preference.
- **A11y**: WCAG AA minimum. Focus traps + focus restore on dialogs, `aria-hidden` on
  decorative SVGs, real `<button>`s, `next/image` with alt text. Preserve this bar.
- **Secrets**: only `ANTHROPIC_API_KEY`, server-side via `.env.local` (gitignored).
  Never expose env values to client components.
- Tailwind v4: CSS-first config in `src/app/globals.css` (`@theme` block). There is no
  tailwind.config.js — don't create one.

## Chatbot content rule

Factual claims the chatbot makes about Dawson are governed by local (gitignored) notes.
Do not add new factual claims, metrics, or projects to the chatbot's system prompt
without checking those notes / asking Dawson first.

## Backlog (reviewed 2026-07, P0 items done)

| Pri | Item |
|-----|------|
| P1 | Dedupe `FORMSPREE_URL` (FeedbackWidget + LeaveMessageForm) into a shared module (project slugs done: `src/data/projects.ts`) |
| P1 | Shared `src/lib/motion.ts`: `EASE` constant (~9 copies) + reduced-motion fade-up setup (~6 copies) |
| P1 | Root `metadataBase` + OpenGraph/Twitter metadata in layout.tsx (needs production domain) |
| P2 | Extract duplicated focus-trap effect (FeedbackWidget, ChatPanel) into `src/hooks/useFocusTrap.ts` |
| P2 | Content-Security-Policy-Report-Only experiment |
| P2 | Optional CI (typecheck + lint + build) |
