// Single source of project order and home-page project copy (CONTENT.md "01 · Selected work").
// Each slug must have a matching content/projects/<slug>.json and .mdx (the case study).
// The first project is the featured card; the rest form the hover list.

export const PROJECTS = [
  {
    slug: "seizure-diary",
    title: "Seizure Diary",
    meta: "Featured · Solo · Ongoing",
    description:
      "A privacy-first app for logging seizures, tracking medications and getting ready for doctor visits. Built for real users, so the work is mostly security, accessibility and data integrity.",
    media: "[placeholder — Seizure Diary screenshot]",
  },
  {
    slug: "collision-cv",
    title: "Collision CV Web",
    meta: "Solo rebuild · 2026",
    description:
      "Real-time collision detection for a drone feed: YOLOv8 inference streamed to the browser over WebSockets with backpressure.",
    media: "[placeholder — 5–8s clip of detection boxes on drone video]",
  },
  {
    slug: "maieutics",
    title: "Maieutics",
    meta: "Team capstone · 2026",
    description:
      "A Canvas-integrated code-review tutor that gives students hints instead of rewritten code, running on a locally hosted model in Docker.",
    media: "[placeholder — screenshot of a hint thread]",
  },
  {
    slug: "cloud-files",
    title: "Cloud File Distribution",
    meta: "Personal project · 2025",
    description:
      "Hybrid AWS app: Flask on EC2 for steady traffic, Lambda for file events, and time-limited S3 links delivered by SES.",
    media: "[placeholder — diagram or screenshot]",
  },
] as const;

export type Project = (typeof PROJECTS)[number];
export type ProjectSlug = Project["slug"];
export const PROJECT_SLUGS: readonly ProjectSlug[] = PROJECTS.map((p) => p.slug);

// Extra detail for the featured card (Seizure Diary).
export const FEATURED = {
  callout: {
    label: "Security · one decision",
    figure: "16 KiB",
    text: "cap on auth request bodies, closing an unauthenticated memory-exhaustion path on the live site.",
  },
  privacy:
    "Only you can see your entries: every query is scoped to your account, and nothing is sold or shared.",
  metric: "[placeholder — a result with a baseline, before → after]",
  stack: ["Next.js", "Prisma", "Postgres", "Better Auth (Google OAuth)", "Sentry"],
  liveSite: "https://seizure-diary.vercel.app",
  demo: {
    label: "Try it · sample data, nothing is saved",
    types: ["Focal", "Absence", "Tonic-clonic"],
    entries: [
      { type: "Absence", when: "9:14 AM" },
      { type: "Focal", when: "Yesterday" },
    ],
  },
} as const;
