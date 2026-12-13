// The Journal's loader (DESIGN.md "Journal", CONTENT.md "Journal"). Reads
// content/journal/*.mdx (never drafts/), parses each file's frontmatter with
// next-mdx-remote's compileMDX, and fails the build on any broken rule, listing every
// problem at once. Warnings (long quotes, big images) are printed instead.
// parseEntries() is pure over in-memory files, so the rules are unit-tested
// (journal.test.mjs); loadJournal() adds the filesystem. Server-only: client code
// imports types from here, never values.

import fs from "node:fs";
import path from "node:path";
import { compileMDX } from "next-mdx-remote/rsc";

export const JOURNAL_DIR = path.join(process.cwd(), "content", "journal");
/** Longer quotes still show in the Journal, never in the menu's top line (warning). */
export const MENU_QUOTE_MAX = 240;
/** Entry images over this on the long side get a warning. */
export const IMAGE_MAX = 1000;
/** The list row's excerpt, in characters: a little over 4 lines at desktop width; CSS clips it to 4. */
export const EXCERPT_CHARS = 400;
/** The hover preview's length, in words. */
export const PREVIEW_WORDS = 120;
/** A day page lists its ## headings under "On this day" from this many up. */
export const TOPICS_MIN = 3;
/**
 * Element ids the site already uses (journal.test.mjs keeps this in step with the
 * id="…" literals in src/). A day page's heading ids skip these, so a "## Contact"
 * can't take the footer's `contact` or a "## Main" the skip link's `main`.
 */
export const RESERVED_IDS = ["main", "contact", "work", "about", "experience", "toolkit", "on-this-day", "quick-log-label"];
/** Frontmatter fields; anything else (a typo like `sorce`) fails the build. */
const FIELDS = ["date", "title", "quotes", "note"];
const QUOTE_FIELDS = ["text", "source", "lang"];
const WORDS_PER_MINUTE = 200;

export type Quote = { text: string; source?: string; lang?: string };
/** A `##` heading on a day page, linked from "On this day". */
export type Topic = { id: string; text: string };
/** One day: content/journal/YYYY-MM-DD.mdx, shown at /journal/YYYY-MM-DD. */
export type Entry = {
  date: string;
  title: string;
  quotes: [Quote, Quote];
  note?: string;
  /** The Markdown body, frontmatter stripped; "" when the day has no writing. */
  body: string;
  /** Minutes, only when there's a body. */
  readingTime?: number;
  /** Plain text of the body's paragraphs, cut at a word boundary: the list row's excerpt. */
  excerpt: string;
  /** The first PREVIEW_WORDS words of the same text: the hover preview. */
  preview: string;
  /** The body's ## headings, in order. */
  topics: Topic[];
};

/** The menu's top line outside Tết (DESIGN.md "The menu"), decided on the server. */
export type MenuTopLine = { quotes: Quote[]; href: string; day: string };
/** What the menu needs from the Journal: the top line and day titles for search. */
export type MenuJournal = { topLine: MenuTopLine | null; days: { date: string; title: string }[] };

const DATE = /^\d{4}-\d{2}-\d{2}$/;
const LANG = /^[a-z]{2,3}(-([a-z]{2}|\d{3}))?$/i;
/** The same delimiters vfile-matter (compileMDX's frontmatter parser) uses. */
const FRONTMATTER = /^---(?:\r?\n|\r)(?:[\s\S]*?(?:\r?\n|\r))?---(?:\r?\n|\r|$)/;

/** Characters as people count them (code points), not UTF-16 units. */
const length = (s: string) => [...s].length;

const unknownFields = (value: Record<string, unknown>, allowed: string[], at: string) =>
  Object.keys(value)
    .filter((k) => !allowed.includes(k))
    .map((k) => `${at}unknown field "${k}" (allowed: ${allowed.join(", ")})`);

/**
 * Width and height from an image file's header (PNG, GIF, WebP, JPEG), or null if
 * it's another format or unreadable. Enough for the 1000px check without a dependency.
 */
export function imageSize(b: Uint8Array): { width: number; height: number } | null {
  const v = new DataView(b.buffer, b.byteOffset, b.byteLength);
  const ascii = (at: number, n: number) => String.fromCharCode(...b.subarray(at, at + n));
  try {
    if (ascii(1, 3) === "PNG") return { width: v.getUint32(16), height: v.getUint32(20) };
    if (ascii(0, 3) === "GIF") return { width: v.getUint16(6, true), height: v.getUint16(8, true) };
    if (ascii(0, 4) === "RIFF" && ascii(8, 4) === "WEBP") {
      const chunk = ascii(12, 4);
      if (chunk === "VP8X")
        return { width: 1 + (v.getUint32(24, true) & 0xffffff), height: 1 + (v.getUint32(27, true) & 0xffffff) };
      if (chunk === "VP8L") {
        const bits = v.getUint32(21, true);
        return { width: 1 + (bits & 0x3fff), height: 1 + ((bits >>> 14) & 0x3fff) };
      }
      if (chunk === "VP8 ") return { width: v.getUint16(26, true) & 0x3fff, height: v.getUint16(28, true) & 0x3fff };
      return null;
    }
    if (b[0] === 0xff && b[1] === 0xd8) {
      // JPEG: walk the segments to the first start-of-frame (SOF0–SOF15, minus DHT/JPG/DAC).
      for (let i = 2; b[i] === 0xff; i += 2 + v.getUint16(i + 2)) {
        const marker = b[i + 1];
        if (marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc)
          return { width: v.getUint16(i + 7), height: v.getUint16(i + 5) };
      }
    }
  } catch {
    // A truncated file reads past its end: unreadable.
  }
  return null;
}

/** Empty, whitespace-only or missing text counts as absent (undefined). */
function optionalText(value: unknown, field: string, errors: string[]): string | undefined {
  if (value === undefined || value === null) return undefined;
  if (typeof value !== "string") {
    errors.push(`${field} must be text`);
    return undefined;
  }
  return value.trim() || undefined;
}

/**
 * A `date` as "YYYY-MM-DD", or null if it isn't a real calendar date. Accepts the
 * string YAML usually gives and a Date (YAML 1.1 timestamps), which is read in UTC:
 * an unquoted date is UTC midnight, the day before in Alabama.
 */
export function readDate(value: unknown): string | null {
  let text: string;
  if (value instanceof Date) {
    if (Number.isNaN(value.getTime()) || value.getTime() % 86_400_000 !== 0) return null;
    text = value.toISOString().slice(0, 10);
  } else if (typeof value === "string" && DATE.test(value.trim())) {
    text = value.trim();
  } else {
    return null;
  }
  const [y, m, d] = text.split("-").map(Number);
  const back = new Date(Date.UTC(y, m - 1, d));
  return back.getUTCFullYear() === y && back.getUTCMonth() === m - 1 && back.getUTCDate() === d ? text : null;
}

const format = (options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat("en-US", { ...options, timeZone: "UTC" });
const DAY = format({ month: "short", day: "numeric" });
const DAY_YEAR = format({ month: "short", day: "numeric", year: "numeric" });
const MONTH = format({ month: "long", year: "numeric" });
const utc = (date: string) => new Date(`${date}T00:00:00Z`);

/** "Dec 3" */
export const formatDay = (date: string) => DAY.format(utc(date));
/** "Dec 3, 2026" */
export const formatDayYear = (date: string) => DAY_YEAR.format(utc(date));
/** "December 2026", from a date or a "YYYY-MM" month. */
export const formatMonth = (dateOrMonth: string) => MONTH.format(utc(`${dateOrMonth.slice(0, 7)}-01`));

/** Folded month label: "November 2026 · 27 entries" ("1 entry"). */
export const monthSummary = (month: string, entries: readonly Entry[]) =>
  `${formatMonth(month)} · ${entries.length} ${entries.length === 1 ? "entry" : "entries"}`;

/** "6 min read": body words ÷ 200, rounded up, minimum 1. */
export const readingMinutes = (words: number) => Math.max(1, Math.ceil(words / WORDS_PER_MINUTE));

// The Markdown syntax tree (mdast), as much of it as the loader reads.
type MdNode = {
  type: string;
  value?: string;
  alt?: string | null;
  url?: string;
  depth?: number;
  children?: MdNode[];
  data?: { hProperties?: Record<string, unknown> };
};

/** A node's text as a reader sees it: no URLs, image tags or emphasis markers. */
const plainText = (node: MdNode): string =>
  node.type === "text" || node.type === "inlineCode" ? (node.value ?? "") : (node.children ?? []).map(plainText).join("");

/** "Đi chợ: notes & ideas" → "di-cho-notes-ideas". */
export const slugify = (text: string) =>
  text
    .toLowerCase()
    .replace(/đ/g, "d")
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "") || "section";

/**
 * Remark plugin: gives each top-level ##/### heading an id from its text, unique on the
 * page and never one of RESERVED_IDS (a repeat gets -2, -3…). The loader and the day
 * page both run it, so "On this day" links and the rendered ids always agree. Case
 * studies run it too, for their heading "#" anchors.
 */
export function remarkHeadingIds() {
  return (tree: MdNode) => {
    const taken = new Set(RESERVED_IDS);
    for (const node of tree.children ?? []) {
      if (node.type !== "heading" || (node.depth !== 2 && node.depth !== 3)) continue;
      const base = slugify(plainText(node));
      let id = base;
      for (let n = 2; taken.has(id); n++) id = `${base}-${n}`;
      taken.add(id);
      node.data = { ...node.data, hProperties: { ...node.data?.hProperties, id } };
    }
  };
}

/** Cuts text to at most `max` characters at a word boundary (a single longer word stays whole). */
export function cutAtWord(text: string, max: number): string {
  if (length(text) <= max) return text;
  const head = [...text].slice(0, max + 1).join("");
  const end = head.search(/\s\S*$/);
  return end > 0 ? head.slice(0, end) : text.split(/\s/)[0];
}

/**
 * Walks an entry's syntax tree: counts words in text, inline code and code blocks (so
 * link URLs, image tags and heading markers aren't counted) and collects images.
 */
function scan(tree: MdNode) {
  let words = 0;
  const images: { alt: string; url: string }[] = [];
  const visit = (node: MdNode) => {
    if (node.type === "image") {
      images.push({ alt: (node.alt ?? "").trim(), url: node.url ?? "" });
      return;
    }
    if (node.type === "text" || node.type === "inlineCode" || node.type === "code") {
      words += (node.value ?? "").split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;
    }
    node.children?.forEach(visit);
  };
  visit(tree);
  return { words, images };
}

function readQuotes(value: unknown, errors: string[], warnings: string[]): [Quote, Quote] | null {
  if (!Array.isArray(value) || value.length !== 2) {
    errors.push("quotes must be a list of exactly two");
    return null;
  }
  const quotes = value.map((raw: unknown, i): Quote => {
    const at = `quote ${i + 1}`;
    const q = raw && typeof raw === "object" ? (raw as Record<string, unknown>) : {};
    errors.push(...unknownFields(q, QUOTE_FIELDS, `${at}: `));
    const text = typeof q.text === "string" ? q.text.trim() : "";
    if (!text) errors.push(`${at}: text is empty`);
    else if (length(text) > MENU_QUOTE_MAX)
      warnings.push(`${at} is over ${MENU_QUOTE_MAX} characters, so it won't appear in the menu`);
    const source = optionalText(q.source, `${at}: source`, errors);
    const lang = optionalText(q.lang, `${at}: lang`, errors);
    if (lang && !LANG.test(lang)) errors.push(`${at}: lang "${lang}" isn't a language tag like vi or vi-VN`);
    return { text, ...(source && { source }), ...(lang && { lang }) };
  });
  return [quotes[0], quotes[1]];
}

type Parsed = { entry?: Entry; errors: string[]; warnings: string[] };

/** An entry image's bytes by URL (the loader reads public/), or null if it's missing. */
type ReadImage = (url: string) => Uint8Array | null;

async function parseEntry(name: string, source: string, readImage: ReadImage): Promise<Parsed> {
  const errors: string[] = [];
  const warnings: string[] = [];
  const stem = name.replace(/\.mdx$/, "");
  let tree: MdNode = { type: "root" };
  let fm: Record<string, unknown>;
  try {
    const compiled = await compileMDX<Record<string, unknown>>({
      source,
      options: {
        parseFrontmatter: true,
        // remarkHeadingIds sets the heading ids; the second plugin keeps the tree for
        // scan() and "On this day". Neither changes what's checked.
        mdxOptions: { remarkPlugins: [remarkHeadingIds, () => (t: MdNode) => void (tree = t)] },
      },
    });
    fm = compiled.frontmatter;
  } catch (e) {
    return { errors: [e instanceof Error ? e.message : String(e)], warnings };
  }

  const date = readDate(fm.date);
  errors.push(...unknownFields(fm, FIELDS, ""));
  if (!date) errors.push(`date must be a real YYYY-MM-DD date (got ${JSON.stringify(fm.date)})`);
  else if (stem !== date) errors.push(`the filename must be the entry's date (${date}.mdx)`);
  const title = optionalText(fm.title, "title", errors);
  // (A non-text title already got "title must be text".)
  if (!title && (fm.title == null || typeof fm.title === "string")) errors.push("title is required");
  const quotes = readQuotes(fm.quotes, errors, warnings);
  const note = optionalText(fm.note, "note", errors);
  if (note && /[\r\n]/.test(note)) errors.push("note must be one line");
  const body = source.replace(FRONTMATTER, "").trim();

  const { images, words } = scan(tree);
  for (const img of images) {
    if (!img.alt) errors.push(`image ${img.url} needs alt text`);
    if (!img.url.startsWith(`/journal/${stem}/`) || img.url.includes("..")) errors.push(`image ${img.url} must live in /journal/${stem}/`);
    else {
      const bytes = readImage(img.url);
      const size = bytes && imageSize(bytes);
      if (!bytes) errors.push(`image ${img.url} isn't in public${img.url}`);
      else if (!size) warnings.push(`couldn't read the size of ${img.url} to check the ${IMAGE_MAX}px limit`);
      else if (Math.max(size.width, size.height) > IMAGE_MAX)
        warnings.push(`image ${img.url} is ${size.width}×${size.height}; keep the long side at ${IMAGE_MAX}px or less`);
    }
  }
  if (errors.length || !date || !title || !quotes) return { errors, warnings };

  // Excerpt and preview: the top-level paragraphs only (no headings, lists, code or
  // quotes), as plain text with whitespace collapsed.
  const prose = (tree.children ?? [])
    .filter((n) => n.type === "paragraph")
    .map(plainText)
    .join(" ")
    .replace(/\s+/g, " ")
    .trim();
  const entry: Entry = {
    date,
    title,
    quotes,
    ...(note && { note }),
    body,
    ...(body && { readingTime: readingMinutes(words) }),
    excerpt: cutAtWord(prose, EXCERPT_CHARS),
    preview: prose.split(" ").slice(0, PREVIEW_WORDS).join(" "),
    topics: (tree.children ?? []).flatMap((n) =>
      n.type === "heading" && n.depth === 2 ? [{ id: String(n.data?.hProperties?.id), text: plainText(n) }] : [],
    ),
  };
  return { entry, errors, warnings };
}

/**
 * Validates every entry; throws one error listing every broken rule. Entries come back
 * newest first, with warnings ("file: message") for the caller to print. Filenames are
 * dates, so there's one entry per date.
 * `readImage` gives an entry image's bytes from public/ (the loader passes fs).
 */
export async function parseEntries(
  files: readonly { name: string; source: string }[],
  readImage: ReadImage,
) {
  const parsed = await Promise.all(
    files.map(async (f) => ({ name: f.name, ...(await parseEntry(f.name, f.source, readImage)) })),
  );
  const errors = parsed.flatMap((p) => p.errors.map((e) => `${p.name}: ${e}`));
  const warnings = parsed.flatMap((p) => p.warnings.map((w) => `${p.name}: ${w}`));
  if (errors.length) throw new Error(`Journal: ${errors.length} problem(s)\n  ${errors.join("\n  ")}`);
  const entries = parsed.flatMap((p) => (p.entry ? [p.entry] : [])).sort((a, b) => b.date.localeCompare(a.date));
  return { entries, warnings };
}

/** The day page's "On this day" list: the ## topics, or none under TOPICS_MIN. */
export const onThisDay = (entry: Pick<Entry, "topics">): Topic[] =>
  entry.topics.length >= TOPICS_MIN ? entry.topics : [];

/** The newest entry's quotes that fit the menu (≤ 240 characters), or null if none do. */
export function menuTopLine(entries: readonly Entry[]): MenuTopLine | null {
  const newest = entries[0];
  if (!newest) return null;
  const quotes = newest.quotes.filter((q) => length(q.text) <= MENU_QUOTE_MAX);
  if (!quotes.length) return null;
  return { quotes, href: `/journal/${newest.date}`, day: formatDay(newest.date) };
}

const printed = new Set<string>();
let cached: Promise<Entry[]> | undefined;

async function read(): Promise<Entry[]> {
  // An empty or missing folder is fine: the Journal shows "No entries yet."
  const files = fs.existsSync(JOURNAL_DIR)
    ? fs
        .readdirSync(JOURNAL_DIR, { withFileTypes: true })
        .filter((d) => d.isFile() && d.name.endsWith(".mdx"))
        .map((d) => ({ name: d.name, source: fs.readFileSync(path.join(JOURNAL_DIR, d.name), "utf8") }))
    : [];
  const { entries, warnings } = await parseEntries(files, (url) => {
    const file = path.join(process.cwd(), "public", url);
    return fs.existsSync(file) ? fs.readFileSync(file) : null;
  });

  for (const w of warnings) {
    if (printed.has(w)) continue;
    printed.add(w);
    console.warn(`⚠ Journal: ${w}`);
  }
  return entries;
}

/** Every entry, newest first. Read once per build; re-read on every call in dev. */
export function loadJournal(): Promise<Entry[]> {
  if (!cached || process.env.NODE_ENV === "development") cached = read();
  return cached;
}

/** The menu's Journal data, from the server (the menu is a client component). */
export async function menuJournal(): Promise<MenuJournal> {
  let entries: Entry[];
  try {
    entries = await loadJournal();
  } catch (e) {
    // The root layout calls this, so in dev a half-written entry (like a fresh
    // `npm run quote` template) mustn't take down every page: /journal still shows the
    // error, and the build still fails on it.
    if (process.env.NODE_ENV !== "development") throw e;
    console.error(e);
    return { topLine: null, days: [] };
  }
  return { topLine: menuTopLine(entries), days: entries.map(({ date, title }) => ({ date, title })) };
}
