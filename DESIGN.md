# DESIGN.md — Paper & Ink

The look and behavior of dawsdo's portfolio. Read this before changing any UI.
Facts (names, dates, project details, copy) live in `CONTENT.md`, not here.
Reference mockup: https://claude.ai/artifact/FjYXyFuEecPw311AmJhZC5

## Principles

1. Calm first. One column, lots of paper, nothing moves until the visitor does something.
2. Color is earned. The page is monotone; on the paintings (the lions, the drum, the menu envelope) and the performance photos, color appears only after interaction (hover, tap, flip). Two exceptions: the headshot is always in color, and during the Tết season (see "The menu") both seasonal envelopes, the menu envelope and the lộc envelope, show in color from the start, a festive touch for those three weeks.
3. Craft over volume. Front-end skill shows in small precise details (lifting letters, the lions, the page turn), never in loud effects.
4. Real over placeholder. Real photos, real screenshots, real numbers with baselines. If a fact is missing, leave a visible `[placeholder]`, never invent one.

## Tokens

| Token | Value | Use |
|---|---|---|
| `--paper` | `#F3F1EA` | page background |
| `--card` | `#FAF9F5` | cards, pages, buttons |
| `--card-2` | `#EDEAE1` | stacked-page shadow, hover fills |
| `--ink` | `#1B1A17` | headings, primary text, primary button |
| `--ink-2` | `#4A4843` | body text |
| `--muted` | `#6B6860` | labels, captions (passes 4.5:1 on paper) |
| `--rule` | `#D8D3C7` | borders, dividers |
| `--rule-2` | `#B9B3A5` | dashed placeholders, link underlines |
| `--accent` | `#A8322A` | reserved; currently unused in UI chrome |

No other colors in UI chrome. No gradients, no glows, no colored shadows. The one exception is seasonal: the menu envelope's soft gold glow during Tết (see "The menu"). Shadows are only `0 6px 20px rgba(27,26,23,.10)` (floating surfaces: the menu panel, the featured-card callout at rest) and `0 10px 30px rgba(27,26,23,.12)` (turning page, hovered callout).

## Type

- Body and headings: **Newsreader** (Google Fonts, weights 400/500/600, optical size on).
- Labels, meta, dates, tags, captions: **JetBrains Mono** 400/500, 11–13px.
- Name in hero: Newsreader 500, `clamp(56px, 11vw, 88px)`, letter-spacing -0.02em.
- Tagline: 23px, `--ink-2`. Body: 17–18px, line-height 1.5–1.6. H2 34px, H3 24px, weight 500.
- Section labels: mono 12px uppercase, letter-spacing .08em, `--muted`, followed by a 1px `--rule` line filling the row ("01 · Selected work ——————").

## Layout

- Single column, `max-width: 880px`, side padding 32px. Works at 360px wide.
- Top bar: `dawsdo` wordmark (mono 16px, 500) left = home link. Nav right: Work, About, Experience, Journal, Résumé ↗ (mono 13px). Desktop keeps this visible nav. Where the hanging envelope doesn't show, one "Menu" button sits at the top right and opens the menu (see "The menu"); on phones it replaces the old nav-links dropdown entirely, since the menu's Pages group carries those links. No logo image in the top bar.
- Section order: Hero → 01 Selected work → 02 About → 03 Experience → 04 Toolkit → Footer.

## Routes

- `/` single-page home (all sections above).
- `/projects/[slug]` case studies (existing MDX, restyled).
- `/journal` list, `/journal/[slug]` entry.
- Old `/about`, `/projects`, `/experience`, `/contact` permanently redirect to `/#about`, `/#work`, `/#experience`, `/#contact` (next.config redirects) so old links keep working.
- `not-found.tsx`: keep the terminal 404, restyled in paper and ink (mono, no traffic-light colors).
- Section spacing: 88px bottom padding. Hero: 128px top padding.

## Components

### Hero
Name (per-letter spans) → tagline → status row (mono 13px: "● Open to Spring & Summer 2027 internships", "Graduating Dec 2026", "Alabama") → the three lions row → the drum.

- **Restraint rule:** besides the name, tagline and status row, the hero holds the three lions and the drum, and nothing else is added there. The hanging envelope is the menu (site chrome, see "The menu"), not hero content. The fox belongs to the 404 page (Prompt 9).
- **Per-letter lift:** each letter of the name is its own `aria-hidden` span; on hover it lifts 7px (`.3s cubic-bezier(.2,.8,.2,1)`). The `h1` keeps `aria-label="Dawson Do"`.

### Three lions (signature element)
Yellow, red, black impasto lion heads in a row, max 720px wide, centered, bottom-aligned. Widths 33% / 40% / 33%, red in front with `margin: 0 -3%`. Each lion is a `<button aria-label="Wake {name}, the {color} lion">` (e.g. "Wake Durian, the yellow lion"), so the accessible name includes the visible name (WCAG 2.5.3). Caption below (mono 11px, muted). Hovering or focusing a lion shows its name under it (names in CONTENT.md); on touch screens a tap shows it for about 2s along with the bite, also under reduced motion. The row reserves the label space, so a name never shifts layout.

States:
- **Idle:** grayscale (`filter: grayscale(1) contrast(1.05)`), slow "breathe" (scale 1.015, 4.2–5.1s, staggered per lion). The breathe is treated as decorative under WCAG 2.2.2 (a 1.5% scale, off under reduced motion), so it has no pause control.
- **Watching:** while the pointer is over the row, each head turns toward it with `perspective(900px) rotateY/rotateX` plus a small translate, eased `.55s cubic-bezier(.2,.8,.2,1)`. Track pointer with `requestAnimationFrame`, not per-event setState.
- **Bite:** when the pointer enters a lion's zone (or on tap), it plays one bite (1.25s): pull back → lunge toward pointer (CSS vars `--lx/--ly`) with mouth open → overshoot down onto the pointer and snap shut → tug left/right → release and settle. Open-mouth painting is swapped in from 12%–36% of the animation. 1.5s cooldown per lion. Color turns on and stays on after the first bite.
- **Touch** (only on `(hover: none), (pointer: coarse)`; mouse and trackpad unchanged): no watching or hover bite. There is no automatic greeting bite: the drum replaces it, so the lions move only when asked. The touch caption (CONTENT.md) replaces the cursor wording.
- **Later upgrade:** when Veo video clips exist (idle loop + bite per lion), replace the image swap with `<video>` (muted, playsinline), keeping the head-turn transform on the wrapper. Blend the clip's off-white background into paper.

### The drum
A small painted drum (`public/performance/drum.webp`, struck by two `drumstick.webp` sticks) centred under the lion row. It is a `<button>` labelled "Beat the drum". Grayscale until hovered or played, like the lions. Click, tap, Enter or Space plays one performance of about 2.6s, every beat on one shared tempo stored in `src/lib/motion.ts`:
- **Rhythm:** soft, soft, ACCENT, played twice. On each hit the two drumsticks strike the head and the drum squashes slightly.
- **Lions:** they turn color, bob on soft beats and rise on accents, slightly staggered.
- **Finale:** all three lions turn toward whichever menu trigger is visible: the hanging envelope, or the header "Menu" button (top right) where the envelope doesn't show. A 3D head turn of about 16°, reusing the Watching behaviour aimed at that trigger.
- Drum accents also nudge the menu envelope, when it shows.
- **Reduced motion:** pressing the drum still fades the drum's and the lions' color on, with no movement.

### The menu (replaces the chatbot)
- **Trigger, desktop:** shown only when `(hover: hover) and (pointer: fine)` and the viewport is at least 1100px wide (narrower margins can't hold it). A thin string hanging from the top of the viewport in the right margin, with the painted lì xì envelope (`public/performance/envelope.webp`) on it and a label beside or below it, whichever fits ("menu ⌘K" on Mac, "menu Ctrl K" elsewhere, words in CONTENT.md). The server renders just "menu" and the shortcut is added after mount, so there's no hydration mismatch. It is fixed to the top of the viewport and stays while you scroll: site chrome, not hero content. Grayscale until hovered. When the cursor brushes it, it swings with damped string physics: a few degrees normally, never more than ~9°, settling in ~3s. Drum accents nudge it too. Clicking it opens the menu.
- **Trigger, everywhere else** (phones, touch tablets, narrow windows): one plain "Menu" button in the header (top right) opens the same menu. It is merged with the old nav-links dropdown: there is no second "Menu" control. No hanging envelope.
- **Panel position:** with the envelope, the panel opens just below it, right-aligned, kept fully inside the viewport. Without the envelope (phones, touch tablets, narrow windows), it opens just below the header "Menu" button, right-aligned, kept fully inside the viewport; on screens narrower than the panel's 340px plus margins, it spans the width with 16px side margins. This replaces the old bottom-right placement, which only existed because of the round button.
- **Panel:** 340px: "Jump to" search input; Pages group at the top, on every screen size (Work, About, Experience, Journal, Résumé ↗; on desktop it's a command-palette convenience beside the visible nav); Projects group (each case study); Actions group (Copy email, Open résumé ↗, Leave a message → existing Formspree). Footer tip "⌘K / Ctrl+K opens this from anywhere" (hidden on touch devices). ⌘K / Ctrl+K opens the same panel. Esc closes. Opened from the keyboard (the shortcut, or Enter/Space on the trigger), focus moves into the search input; opened by a tap or click, focus moves to the panel itself so a phone doesn't raise its keyboard, and typing still goes to the search input. Focus is trapped while open and returns to the trigger on close.
- **Tết season:** from the hand-checked table of Tết dates in CONTENT.md (Vietnam time), the season runs from 7 days before Tết to 14 days after. During it the menu envelope gets a soft gold glow, a second envelope (`public/performance/envelope-loc.webp`) hangs lower beside it, and the panel's top line shows a traditional wish (wishes in CONTENT.md), one picked at random per page load. The wish never rotates on a timer, so there's nothing to animate or stop. Outside the window nothing seasonal shows.
- **Top line outside Tết (later, with the Journal, Prompt 7):** one of today's two Journal quotes. Until the Journal exists there is no top line outside Tết.

### Project cards
- **Featured (Seizure Diary):** full-width card, `--card`, 1px rule, 6px radius, 28px padding.
  - Top: media row (330px): screenshot (or placeholder) with a **callout card** floating over its bottom-right corner: mono label "Security · one decision", big figure "16 KiB", one-line explanation. On hover the callout lifts (`translate(-10px,-8px)`, larger shadow, .5s).
  - Left column: meta label, H2, description, **privacy line** (lock icon + mono "Privacy ·" + sentence from CONTENT.md), metric line, stack line, links.
  - Right column: live client-only quick-log demo with sample data, nothing saved, `aria-live` list.
- **Other projects — hover list:** left column of project names (Newsreader 30px, 500); active one in ink, others `#7E7A70`. Hover, focus or click swaps the preview on the right (media slot 230px, meta, description, "Read the case study →") with a .45s fade-up. Below the list: "Everything else · github.com/dawsdo ↗". On phones it stacks (list above preview).
- Metrics only with a baseline (before → after). Unverified numbers are not shown.

### Photo book (About)
A paper page (480px tall) with a second page peeking behind it. Photos `object-fit: contain` inside 16px padding. Click the page, use ← → buttons (44px round), or swipe (> 40px) to turn. Turning: the top page rotates around its left edge (`rotateY(0 → -180deg)`, `.75s cubic-bezier(.45,.05,.3,1)`, `perspective: 1800px`, backface hidden, back face is plain paper). Previous reverses it. Counter "03 / 08" + caption in mono, `aria-live="polite"`. Grayscale until hovered or first turned, then color.

### About text
Beside the book: headshot (round, 72px, always in color, per principle 2) + "Hi, I'm Dawson.", bio paragraphs, then a small lion + one line about lion dance.

### Experience list
Rows with 40px mono monogram box, title (19px 500), org (16px ink-2), dates right (mono 12px muted), 1px rule between rows.

### Toolkit
Pills: mono 12px, 1px rule, radius 999px, padding 6px 12px. Static (no marquee).

### Decoding labels
Mono section labels ("01 · Selected work" …) and nav links decode: random glyphs settle left-to-right into the real text over ~650ms. Section labels decode once when they first scroll into view; nav links on hover. The real text is always in the accessible name (`aria-label` on the element, glyph text `aria-hidden`). Monospace only, never body text or headings. Off with reduced motion.

### Footer
Rule on top. "Say hello: email" (20px), GitHub / LinkedIn / Résumé links (mono 13px), "Built by hand with Next.js · © year Dawson Do".
**Later phase — Listening line:** three small ink equalizer bars + grayscale album art (color on hover) + "Listening to [song] · [artist]" (mono 13px). Clicking opens a "Liner notes" paper card with the last 5 tracks. Data from a cached server route reading Spotify; hidden entirely when nothing recent.

### Journal
- `/journal`: H1 "Journal" (64px), one-line intro, then entries newest first. Each entry row: date + reading time (mono), title (26px), **the day's two quotes** under the title (italic 17px with mono source, thin rule on the left), a "Preview" toggle button (aria-expanded) that drops down a paper card with the excerpt, optional "Why these quotes" line and "Read the full entry →". No streak calendar.
- `/journal/[slug]`: reading column (~680px), 19px body, line-height 1.7. Ends with a "Today's quotes" divider, both quotes centered (italic 24px, mono source), optional note, then prev / all entries / next links.
- Content: `content/journal/<slug>.mdx` with frontmatter (see CONTENT.md), compiled with `compileMDX({ options: { parseFrontmatter: true } })` from the existing next-mdx-remote — no new MDX packages.

## Motion rules

- Reduced motion is gentler, not frozen. Under `prefers-reduced-motion: reduce` all movement goes: no breathe, no follow, no bite, no drum performance, no envelope physics, no head turns (watching or the drum finale), no page-turn rotation, no letter lift, no callout lift. Opacity fades stay: the photo book crossfades (opacity only, same .75s duration) instead of turning, the hover-list preview keeps its opacity fade but drops the translate, and the drum and the menu envelope just fade their color on (pressing the drum fades the drum's and the lions' color on, with no movement).
- The whole drum performance (sticks, squash, lion bobs and rises, envelope nudges) runs on one shared tempo stored in `src/lib/motion.ts`.
- Nothing animates on load except the intro and the lions' idle breathe.
- **Intro — "Ink dots → hero" (build last):** ~1.4–1.8s, once per session (`sessionStorage`), skippable by any click/key/scroll, skipped with reduced motion. The red lion appears large in the center as a halftone of ink dots (`public/lions/red-dots.webp`), coming into focus from a soft blur and spreading from the center; color then develops outward from both eyes with feathered edges (masked radial gradients animated with `@property`); the lion glides down into its exact slot in the hero row (Framer Motion shared layout / FLIP); name, tagline, status and the yellow/black lions fade up in a short stagger. No red dots. The page is server-rendered underneath and readable without JS. Reference: canvas artboard "Intro A".

## Accessibility

- Every interactive thing is a real `<button>` or `<a href>`; 44px minimum touch target.
- Visible focus ring: `2px solid --ink`, offset 4px.
- Images: decorative lion layers `alt=""`; the lion row has a group label; photos have real alt text.
- Text contrast 4.5:1 minimum, including mono captions.
- Content must render without JavaScript (server-rendered; interactivity is enhancement).

## Performance

- Lion paintings: WebP with alpha, ≤ 300KB each, `loading="eager"` for the red one only, plus `red-open.webp`, which is also loaded eagerly so the first bite doesn't flicker.
- Photos: ≤ 1000px long side, `loading="lazy"`.
- No WebGL/Three.js on the home page. Lighthouse performance ≥ 90 on mobile.

## Removed from the old site

`CursorEffects` (spotlight + trailing dot), `Magnetic`, `HeroGlint`, the hero clock/countdown, the `Stack` marquee, `FeedbackWidget` (its "leave a message" moves into the menu), the round red-lion button (replaced by the hanging envelope and the header "Menu" button), the whole `chat/` folder and `/api/chat`, `mascot/LionMascot.tsx`, the Contact random-quote and Pac-Man easter egg (quotes now live in the Journal).

## Code conventions

- Tokens live in the `@theme` block of `src/app/globals.css` with the names above (`paper`, `card`, `ink`, …). Old Linear token names (`surface-*`, `ink-lavender`, `hairline`, …) are removed, not aliased.
- Fonts via `next/font/google` (Newsreader, JetBrains Mono) in `layout.tsx`.
- One motion module (`src/lib/motion.ts`) exports the easing curves and durations; no copied `EASE` constants.
- Project order, experience rows and skills come from data files, defined once.

## Not allowed

- A chatbot or any client-visible AI API call.
- New accent colors, gradients, glassmorphism, marquee tickers, scroll-jacking, cursor-follower dots, typing effects.
- Invented metrics, dates or roles. Missing facts stay as `[placeholder]` and get reported.
