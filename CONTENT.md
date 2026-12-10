# CONTENT.md — the source of the site's short copy

This file is the source for the site's short copy: the home page, project cards, menus and captions.
Every name, date, role, number, link and sentence in that copy comes from this file.
If something isn't here, don't write it: leave a visible `[placeholder]` and list it in your report.
Each case study's `content/projects/<slug>.mdx` is written by Dawson and is the source for that project's long-form details.
Items marked `[KEEP EXISTING]` already exist in the repo's data files (`src/data/...`): reuse those values, don't retype them.

## Identity

- Name: Dawson Do
- Wordmark: dawsdo
- Tagline: A lifetime student, drawn to how systems work under the hood.
- Status line: Open to Spring & Summer 2027 internships · Graduating Dec 2026 · Alabama
- Email: [KEEP EXISTING]
- GitHub: github.com/dawsdo
- LinkedIn: [KEEP EXISTING]
- Résumé: /resume.pdf (file not added yet; the link may 404 until it is)

## Hero lions

- Caption (mouse/trackpad): Three lions, one team · hover for their names, or beat the drum
- Caption (touch devices): Three lions, one team · tap the drum
- Group label (screen readers): Our team's three lion-dance heads, painted: yellow, red and black
- Lion names (shown under a lion on hover or focus, or for a moment after a tap on touch screens):
  - Yellow: Durian
  - Red: Mangosteen, plus the line "I danced the head"
  - Black: Longan
- Drum button label: Beat the drum
- Assets: `public/lions/red.webp`, `public/lions/red-open.webp`, `public/lions/yellow.webp`, `public/lions/black.webp`, `public/performance/drum.webp`, `public/performance/drumstick.webp`
- Yellow and black open-mouth paintings: [pending — use closed images, no mouth swap for those two]

## 01 · Selected work

### Seizure Diary (featured)
- Meta: Featured · Solo · Ongoing
- Description: A privacy-first app for logging seizures, tracking medications and getting ready for doctor visits. Built for real users, so the work is mostly security, accessibility and data integrity.
- One decision: Capped auth request bodies at 16 KiB, closing an unauthenticated memory-exhaustion path on the live site.
- Metric: [placeholder — a result with a baseline, before → after]
- Stack: Next.js · Prisma · Postgres · Better Auth (Google OAuth) · Sentry
- Links: case study [KEEP EXISTING path], live site https://seizure-diary.vercel.app
- Demo: client-only quick log with sample data. Types: Focal, Absence, Tonic-clonic. Starting entries: Absence · 9:14 AM, Focal · Yesterday. Label: "Try it · sample data, nothing is saved". Nothing is persisted or sent anywhere.
- Privacy line: Only you can see your entries: every query is scoped to your account, and nothing is sold or shared.
- Callout: label "Security · one decision", figure "16 KiB", text "cap on auth request bodies, closing an unauthenticated memory-exhaustion path on the live site."
- Note: the app is being renamed Episodia; keep "Seizure Diary" until that ships.

### Collision CV Web
- Meta: Solo rebuild · 2026
- Description: Real-time collision detection for a drone feed: YOLOv8 inference streamed to the browser over WebSockets with backpressure.
- Metric: [placeholder — re-measured fps and latency; do NOT reuse the old 92% / 30 fps / sub-100ms numbers]
- Media: [placeholder — 5–8s clip of detection boxes on drone video]

### Maieutics
- Meta: Team capstone · 2026
- Description: A Canvas-integrated code-review tutor that gives students hints instead of rewritten code, running on a locally hosted model in Docker.
- Media: [placeholder — screenshot of a hint thread]

### Cloud File Distribution
- Meta: Personal project · 2025
- Description: Hybrid AWS app: Flask on EC2 for steady traffic, Lambda for file events, and time-limited S3 links delivered by SES.
- Media: [placeholder — diagram or screenshot]

### Below the hover list
- "Everything else · github.com/dawsdo ↗"

## 02 · About

- Headshot: [KEEP EXISTING photo from the current About section]
- Greeting: Hi, I'm Dawson.
- Bio (his own words, from the current site):
  - I'm a CS student at UAB studying systems, the cloud, and applied ML, still chasing the same question I had at seven, staring at a screen of assembly code on the family computer and wondering what on earth it was.
  - Soccer taught me most of what isn't on the resume: how to be sociable, how to get out of my comfort zone, and how to take steps toward caring for myself and my future when it feels uncertain.
  - Right now that future looks like exploring GPU-accelerated computing for data science and ML workflows, graduating December 2026, and looking for Spring and Summer 2027 software engineering internships.
- Lion line: The lion is for my years as Lion Dance Captain. In lion dance, painting the eyes is what brings the lion to life.

### Photo book (`public/book/01.jpg` … `08.jpg`)
| # | Caption | Alt text |
|---|---|---|
| 01 | Studio shoot · the red lion mid-kick | The red lion mid-kick in a studio |
| 02 | Studio shoot · the red lion in profile | The red lion in profile, held high |
| 03 | Outdoor performance · the red lion on the move | The red lion moving across a plaza |
| 04 | Outdoor performance · low stance | The red lion in a low stance |
| 05 | Outdoor performance · standing tall | The red lion standing upright |
| 06 | Outdoor performance · rising over the crowd | The red lion raised above the crowd |
| 07 | Three lions, one team | Three lions performing together |
| 08 | Three lions, one team · the bow | The three lions bowing |

Event names and years: [placeholder]

## 03 · Experience

| Monogram | Title | Org | Dates |
|---|---|---|---|
| LRC | Student IT Assistant | UAB Learning Resource Center | Oct 2024 – Nov 2025 |
| VSA | Lion Dance Captain · Internal VP · Treasurer | Vietnamese Student Association, UAB | Mar 2024 – Jun 2026 |
| ACM | Treasurer | Association for Computing Machinery, UAB | May 2025 – Jun 2026 |
| IZ | Hibachi Chef | Izumi's, Moody, Alabama | [placeholder dates] |

## 04 · Toolkit

TypeScript, React, Next.js, Prisma, PostgreSQL, Python, Flask, Docker, AWS, Tailwind, Vitest, GitHub Actions

## Menu

- Desktop trigger label (beside the hanging envelope): menu ⌘K on Mac, menu Ctrl K elsewhere (the server renders just "menu"; the shortcut is added after mount)
- Header button (wherever the envelope doesn't show; replaces the old nav-links dropdown on phones): Menu
- Button label (screen readers): Open menu
- Menu label (screen readers): Menu
- Search: Jump to
- Pages (first group, every screen size): Work, About, Experience, Journal, Résumé ↗
- Projects: Seizure Diary, Collision CV Web, Maieutics, Cloud File Distribution (each → its case study)
- Actions: Copy email, Open résumé (PDF ↗), Leave a message (existing Formspree form)
- Empty search: No matches
- Tip: ⌘K / Ctrl+K opens this from anywhere
- Copy email status: Copied [email] · if copying fails: Couldn't copy. The email is [email]
- Top line, Tết season only (one traditional wish, picked at random per page load): Chúc mừng năm mới · An khang thịnh vượng · Vạn sự như ý
- Tết dates (first day of the lunar year, Vietnam time; the season runs 7 days before to 14 days after): 2027-02-06, 2028-01-26, 2029-02-13, 2030-02-02, 2031-01-23, 2032-02-11, 2033-01-31, 2034-02-19, 2035-02-08, 2036-01-28
  - 2030 is one day earlier than Chinese New Year (Feb 3), because Vietnam calculates the lunar calendar on GMT+7. That's why this is a hand-checked table, not a library calculation.
  - Add later years before 2036.
- Top line outside Tết: none until the Journal exists; then one of the newest Journal entry's two quotes (rules in DESIGN.md "The menu"), with the line "— [source] · from [Mon D] →", e.g. "— Seneca · from Dec 3 →" ("— [source] · " left out when the quote has no source). Only "from Dec 3 →" is the link.
- Journal (search results only, when a post title matches): the matching posts' titles
- Assets: `public/performance/envelope.webp` (the menu envelope), `public/performance/envelope-loc.webp` (second envelope, Tết season only)

### Leave a message (form inside the menu)
- Heading: Leave a message · back button: Back · send button: Send
- Fields and their errors:
  - Name: Add your name.
  - Email: Add an email I can reply to.
  - Message: Add a message.
- Status: Sending… · Sent. Thank you! · Couldn't send that. Your message is still here: try again, or email [email].

## Journal

- Title: Journal
- Intro: Thoughts on building, school and life. Every entry carries the two quotes I'm holding onto that day.
- Empty state: No entries yet.
- Launch entries: [placeholder — none written yet; ideas: "Why I took the chatbot off my portfolio", "Painting the eyes: how the lions on this site were made"]

### Entries
One entry per date in `content/journal/`; a second entry with the same date fails the build. Two kinds, told apart by `title`:

- **Post** — `content/journal/<slug>.mdx`, frontmatter plus a Markdown body:
  ```yaml
  title: Why I took the chatbot off my portfolio
  date: 2026-12-03
  excerpt: One or two sentences, shown on the list and as the page description.
  quotes:
    - text: "First quote"
      source: Who said it
    - text: "Second quote"
      source: Who said it
      lang: vi
  note: Optional one line on why these quotes fit the day.
  ```
- **Quote day** — `content/journal/YYYY-MM-DD.mdx`, frontmatter only, no body:
  ```yaml
  date: 2026-12-03
  quotes:
    - text: "First quote"
      source: Who said it
    - text: "Second quote"
      source:
  note:
  ```
- With a `title` it's a post and must also have an `excerpt` and a body. Without one it's a quote day and must have neither. Anything in between (a title with no body, a body with no title, an excerpt on a quote day) fails the build.

### Field rules
Each rule fails the build unless it says "warning".
- `date`: a real `YYYY-MM-DD` calendar date, read in UTC (YAML turns an unquoted date into UTC midnight, which would show as the day before in Alabama). Shown as typed and never compared to the current date: there's no scheduled publishing and no `draft` field (drafts live in their own folder, below).
- `quotes`: exactly two, each `text` non-empty.
  - `source`: optional free text; empty counts as absent.
  - `lang`: optional language tag for a quote not in English (e.g. `vi`): a 2–3 letter code, optionally with a region. Missing means English.
  - No citation fields (book, page, URL) and no translation field: a translation goes in the note.
- Only the fields shown above (`title`, `date`, `excerpt`, `quotes`, `note`; `text`, `source`, `lang` in a quote). Any other field, such as a typo like `sorce`, fails the build.
  - Over 240 characters: warning. The quote still shows in full in the Journal but never in the menu.
- `note`: optional, one line, plain text (not Markdown); empty counts as absent. On a quote day it shows on the list row; on a post only under the quotes at the end of the post.
- `excerpt`: posts only, required, plain text, one or two sentences. Over 200 characters: warning. Used on the list row, as the page description and in the RSS item.
- Post slug (the filename): lowercase letters, digits and hyphens only, never date-shaped, so `/journal#2026-12-03` is always a quote day, and never an id the site already uses (`main`, `contact` and the rest listed in `RESERVED_IDS`, `src/lib/journal.ts`), since a post's slug is its row's id on `/journal`.
- Quote-day filename: must equal its `date`.
- Post images: in `public/journal/<slug>/`, written `![alt](/journal/<slug>/name.webp)`. Empty alt text fails the build. Over 1000px on the long side: warning.
- Reading time: computed, never typed. Body words ÷ 200, rounded up, minimum 1, posts only. Markdown syntax (link URLs, image tags, heading markers) isn't counted; words in code blocks are; the quotes aren't.

### Writing workflow
- Daily: `npm run quote` creates `content/journal/YYYY-MM-DD.mdx` for today (this machine's local date) with `date` filled in, two empty text/source pairs and an empty note, prints the path, and reminds that quotes over 240 characters won't appear in the menu. It refuses if any entry already has today's date. `lang` isn't in the template; add it on the days you need it.
- Drafts: `content/journal/drafts/` (gitignored, never read by the site, local only). Publishing a post = moving its file up one level. If that day already has a quote-day file, move its two quotes into the post and delete the quote-day file (the duplicate-date check catches it if you forget).
- Launch: ship the Journal with at least one real entry.

### Labels
- Month heading: December 2026
- Folded month: November 2026 · 3 posts · 27 quote days (singular: 1 post, 1 quote day; a zero count is left out: November 2026 · 27 quote days)
- Row date: Dec 3 · post reading time: 6 min read · post link: Read →
- Source line: — Seneca
- Post page: back link "← Journal" · meta "Dec 3, 2026 · 4 min read" · end divider "QUOTES FROM DEC 3, 2026" (always with the year) · navigation "← Older", "All entries", "Newer →"
- Page titles: Journal — Dawson Do · [post title] — Dawson Do

### RSS (built at launch)
- Channel title: Dawson Do — Journal · link: /journal · description: the intro above
- Item description: the excerpt, a blank line, then each quote on its own line as “text” — Source (" — Source" left out when there's no source)

## Footer

- Say hello: [email]
- Links: GitHub, LinkedIn, Résumé
- Line: Built by hand with Next.js · © {current year} Dawson Do
- Listening line: later phase (needs Spotify)
