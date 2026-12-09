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
- Lion names (shown under a lion on hover or focus):
  - Yellow: Durian
  - Red: Mangosteen, plus the line "I danced the head"
  - Black: no name yet. Show no label (not a `[placeholder]`) until one is chosen.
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
- Top line outside Tết: none until the Journal exists; then one of today's two Journal quotes.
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
- Entry file `content/journal/<slug>.mdx`, frontmatter:
  ```yaml
  title: Why I took the chatbot off my portfolio
  date: 2026-12-03
  excerpt: First few lines shown in the preview.
  quotes:
    - text: "First quote"
      source: Who said it
    - text: "Second quote"
      source: Who said it
  note: Optional one line on why these quotes fit today.
  ```
- Reading time is computed from the body, never typed.
- Launch entries: [placeholder — none written yet; ideas: "Why I took the chatbot off my portfolio", "Painting the eyes: how the lions on this site were made"]

## Footer

- Say hello: [email]
- Links: GitHub, LinkedIn, Résumé
- Line: Built by hand with Next.js · © {current year} Dawson Do
- Listening line: later phase (needs Spotify)
