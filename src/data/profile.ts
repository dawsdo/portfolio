// Identity, contact and About copy. Every value comes from CONTENT.md; email and
// LinkedIn are the values the old Contact section used ([KEEP EXISTING]).

export const NAME = "Dawson Do";
export const WORDMARK = "dawsdo";
export const TAGLINE = "A lifetime student, drawn to how systems work under the hood.";
export const STATUS = [
  "Open to Spring & Summer 2027 internships",
  "Graduating Dec 2026",
  "Alabama",
] as const;

export const EMAIL = "dsdoapps@gmail.com";
export const GITHUB = { href: "https://github.com/dawsdo", display: "github.com/dawsdo" };
export const LINKEDIN = { href: "https://linkedin.com/in/dsdo" };
export const RESUME_HREF = "/resume.pdf";

export const GREETING = "Hi, I'm Dawson.";
export const BIO = [
  "I'm a CS student at UAB studying systems, the cloud, and applied ML, still chasing the same question I had at seven, staring at a screen of assembly code on the family computer and wondering what on earth it was.",
  "Soccer taught me most of what isn't on the resume: how to be sociable, how to get out of my comfort zone, and how to take steps toward caring for myself and my future when it feels uncertain.",
  "Right now that future looks like exploring GPU-accelerated computing for data science and ML workflows, graduating December 2026, and looking for Spring and Summer 2027 software engineering internships.",
] as const;
export const LION_LINE =
  "The lion is for my years as Lion Dance Captain. In lion dance, painting the eyes is what brings the lion to life.";

/** Hero lion caption: `pointer` for mouse/trackpad, `touch` for phones and tablets. */
export const LIONS_CAPTION = {
  pointer: "Three lions, one team · hover for their names, or beat the drum",
  touch: "Three lions, one team · tap the drum",
};
export const LIONS_GROUP_LABEL =
  "Our team's three lion-dance heads, painted: yellow, red and black";
/** Shown under a lion on hover, focus or tap. */
export const LION_NAMES = {
  yellow: { name: "Durian" },
  red: { name: "Mangosteen", line: "I danced the head" },
  black: { name: "Longan" },
} as const;
/** A lion button's accessible name; it includes the visible name (WCAG 2.5.3). */
export const lionLabel = (color: keyof typeof LION_NAMES) =>
  `Wake ${LION_NAMES[color].name}, the ${color} lion`;
export const DRUM_LABEL = "Beat the drum";

/** Header pages (Nav) and the menu's Pages group, in order; Résumé follows them. */
export const PAGES = [
  { label: "Work", href: "/#work" },
  { label: "About", href: "/#about" },
  { label: "Experience", href: "/#experience" },
  { label: "Journal", href: "/journal" },
] as const;
export const RESUME_LABEL = "Résumé";

/** The menu and its message form (CONTENT.md "Menu"). */
export const MENU = {
  /** Beside the hanging envelope; the shortcut is added after mount. */
  trigger: "menu",
  shortcut: { mac: "⌘K", other: "Ctrl K" },
  /** The header button wherever the envelope doesn't show. */
  header: "Menu",
  button: "Open menu",
  dialog: "Menu",
  search: "Jump to",
  pages: "Pages",
  projects: "Projects",
  actions: "Actions",
  /** Search results only, when a post title matches. */
  journal: "Journal",
  copyEmail: "Copy email",
  resume: "Open résumé",
  message: "Leave a message",
  noMatches: "No matches",
  tip: "⌘K / Ctrl+K opens this from anywhere",
  back: "Back",
  send: "Send",
  fields: {
    name: { label: "Name", error: "Add your name." },
    email: { label: "Email", error: "Add an email I can reply to." },
    message: { label: "Message", error: "Add a message." },
  },
  status: {
    copied: `Copied ${EMAIL}`,
    copyFailed: `Couldn't copy. The email is ${EMAIL}`,
    sending: "Sending…",
    sent: "Sent. Thank you!",
    failed: `Couldn't send that. Your message is still here: try again, or email ${EMAIL}.`,
  },
} as const;

/** The Journal's copy (CONTENT.md "Journal"); the rules live in src/lib/journal.ts. */
export const JOURNAL = {
  title: "Journal",
  intro:
    "Thoughts on building, school and life. Every entry carries the two quotes I'm holding onto that day.",
  empty: "No entries yet.",
  minRead: (minutes: number) => `${minutes} min read`,
  read: "Read",
  source: (source: string) => `— ${source}`,
  back: "Journal",
  /** The day page's quotes section, for screen readers: "Quotes from Dec 3, 2026". */
  quotesFrom: (dayYear: string) => `Quotes from ${dayYear}`,
  /** The day page's visible quotes label (uppercased by CSS). */
  quotes: "Quotes",
  onThisDay: "On this day",
  /** The last line of the "Read →" hover preview. */
  previewMore: "Click to read the whole day",
  older: "Older",
  newer: "Newer",
  all: "All entries",
  /** The menu's top line link: "from Dec 3 →". */
  from: (day: string) => `from ${day}`,
  pageTitle: (title: string) => `${title} — Dawson Do`,
} as const;

/** Tết season top line: one wish, picked at random per page load. */
export const TET_WISHES = ["Chúc mừng năm mới", "An khang thịnh vượng", "Vạn sự như ý"] as const;
/**
 * First day of each lunar year, Vietnam time (CONTENT.md "Menu"). Hand-checked, not
 * computed: Vietnam reckons the lunar calendar on GMT+7, so some years (2030) differ
 * from Chinese New Year. Add later years before 2036.
 */
export const TET_DATES = [
  "2027-02-06",
  "2028-01-26",
  "2029-02-13",
  "2030-02-02",
  "2031-01-23",
  "2032-02-11",
  "2033-01-31",
  "2034-02-19",
  "2035-02-08",
  "2036-01-28",
] as const;

/** CONTENT.md: "© {current year}". Computed at build/render time, never hardcoded. */
export const footerLine = () =>
  `Built by hand with Next.js · © ${new Date().getFullYear()} Dawson Do`;
