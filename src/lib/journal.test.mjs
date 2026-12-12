import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import {
  cutAtWord,
  EXCERPT_CHARS,
  imageSize,
  menuTopLine,
  onThisDay,
  monthSummary,
  parseEntries,
  PREVIEW_WORDS,
  readDate,
  RESERVED_IDS,
  slugify,
} from "./journal.ts";

// Builds an .mdx source from frontmatter lines and an optional body.
const mdx = (frontmatter, body = "") => `---\n${frontmatter.trim()}\n---\n${body}`;
const QUOTES = `
quotes:
  - text: "First quote"
    source: Seneca
  - text: "Second quote"
    source:`;
// One entry, content/journal/<date>.mdx; `body` is the writing under the frontmatter.
const day = (date, body = "", extra = "") => ({
  name: `${date}.mdx`,
  source: mdx(`date: ${date}\ntitle: A day\n${QUOTES}\n${extra}`, body),
});
// An entry from raw frontmatter (a title is added unless the lines set one).
const raw = (date, frontmatter, body = "") => ({
  name: `${date}.mdx`,
  source: mdx(`date: ${date}\n${/^title:/m.test(frontmatter) ? "" : "title: T\n"}${frontmatter}`, body),
});
// Image headers, just enough for imageSize(). `png` stands in for public/ files.
const bytes = (n, write) => {
  const b = new Uint8Array(n);
  write(new DataView(b.buffer), (at, s) => b.set([...s].map((c) => c.charCodeAt(0)), at));
  return b;
};
const png = (w, h) =>
  bytes(24, (v, ascii) => {
    ascii(0, "\x89PNG\r\n\x1a\n");
    v.setUint32(16, w);
    v.setUint32(20, h);
  });
const smallImage = () => png(800, 600);
const parse = (...files) => parseEntries(files, smallImage);
const fails = (files, pattern) => assert.rejects(parseEntries(files, smallImage), pattern);

test("exactly two quotes, each with text", async () => {
  await fails([raw("2026-12-03", "quotes:\n  - text: One")], /exactly two/);
  await fails([raw("2026-12-03", 'quotes:\n  - text: One\n  - text: "  "')], /quote 2: text is empty/);
});

test("title is required and non-empty", async () => {
  await fails([raw("2026-12-03", QUOTES.replace("quotes:", "title:\nquotes:"))], /title is required/);
  await fails([raw("2026-12-03", `title: "  "${QUOTES}`)], /title is required/);
  await fails([raw("2026-12-03", `title: [a, b]${QUOTES}`)], /title must be text/);
  assert.equal((await parse(day("2026-12-03"))).entries[0].title, "A day");
});

test("the filename is the entry's date", async () => {
  await fails([{ name: "2026-12-04.mdx", source: day("2026-12-03").source }], /filename must be the entry's date \(2026-12-03\.mdx\)/);
  await fails([{ name: "hello.mdx", source: day("2026-12-03").source }], /filename must be the entry's date/);
});

test("a day with no body has no excerpt, preview, reading time or topics", async () => {
  const [e] = (await parse(day("2026-12-03"))).entries;
  assert.equal(e.body, "");
  assert.equal(e.excerpt, "");
  assert.equal(e.preview, "");
  assert.ok(!("readingTime" in e));
  assert.deepEqual(e.topics, []);
});

test("excerpt and preview: body paragraphs only, as plain text", async () => {
  const body = [
    "## A heading",
    "First *paragraph* with a [link](https://example.com/url) and `code`.",
    "- a list item",
    "> a blockquote",
    "Second\nparagraph.",
  ].join("\n\n");
  const [e] = (await parse(day("2026-12-03", body))).entries;
  const text = "First paragraph with a link and code. Second paragraph.";
  assert.equal(e.excerpt, text);
  assert.equal(e.preview, text);
});

test("excerpt cuts at a word boundary, never mid-word; preview takes the first 120 words", async () => {
  const words = Array.from({ length: 200 }, (_, i) => `word${i}`);
  const [e] = (await parse(day("2026-12-03", words.join(" ")))).entries;
  assert.ok([...e.excerpt].length <= EXCERPT_CHARS);
  assert.ok(e.excerpt.length > EXCERPT_CHARS - 10, "fills the budget");
  assert.ok(words.join(" ").startsWith(`${e.excerpt} `), "ends on a whole word");
  assert.equal(e.preview, words.slice(0, PREVIEW_WORDS).join(" "));

  assert.equal(cutAtWord("one two three", 7), "one two"); // the cut lands on a space
  assert.equal(cutAtWord("one two three", 9), "one two"); // mid-word: back to the space
  assert.equal(cutAtWord("short", 9), "short");
  assert.equal(cutAtWord("unbreakable rest", 4), "unbreakable"); // one long word stays whole
  assert.equal(cutAtWord("Một hai ba", 7), "Một hai"); // characters, not UTF-16 units
});

test("topics: ## headings get unique ids that skip the site's ids; ### aren't topics", async () => {
  const body = ["## Đi chợ: notes & ideas", "Text.", "### A detail", "## Contact", "## Đi chợ: notes & ideas", "## On this day"].join(
    "\n\n",
  );
  const [e] = (await parse(day("2026-12-03", body))).entries;
  assert.deepEqual(e.topics, [
    { id: "di-cho-notes-ideas", text: "Đi chợ: notes & ideas" },
    { id: "contact-2", text: "Contact" },
    { id: "di-cho-notes-ideas-2", text: "Đi chợ: notes & ideas" },
    { id: "on-this-day-2", text: "On this day" },
  ]);
  assert.equal(slugify("!!!"), "section");
});

test("\"On this day\" lists the ## headings from 3 up, none under 3", async () => {
  const topicsFor = async (n) => {
    const body = Array.from({ length: n }, (_, i) => `## Topic ${i + 1}\n\nText.`).join("\n\n");
    return onThisDay((await parse(day("2026-12-03", body))).entries[0]);
  };
  assert.deepEqual(await topicsFor(0), []);
  assert.deepEqual(await topicsFor(2), []);
  assert.deepEqual(
    (await topicsFor(3)).map((t) => t.id),
    ["topic-1", "topic-2", "topic-3"],
  );
  // ### headings don't count toward the 3.
  const mixed = "## One\n\n### Sub a\n\n### Sub b\n\n## Two";
  assert.deepEqual(onThisDay((await parse(day("2026-12-03", mixed))).entries[0]), []);
});

test("dates are real YYYY-MM-DD dates, read in UTC", () => {
  const tz = process.env.TZ;
  process.env.TZ = "America/Chicago"; // Alabama: UTC midnight is the evening before
  try {
    assert.equal(readDate("2026-12-03"), "2026-12-03");
    assert.equal(readDate(new Date(Date.UTC(2026, 11, 3))), "2026-12-03"); // a YAML 1.1 timestamp
    assert.equal(readDate(new Date(Date.UTC(2026, 11, 3, 15))), null); // has a time
    assert.equal(readDate("2026-02-30"), null);
    assert.equal(readDate("2026-1-3"), null);
    assert.equal(readDate(20261203), null);
  } finally {
    if (tz === undefined) delete process.env.TZ;
    else process.env.TZ = tz;
  }
});

test("dates show as typed, whatever the build machine's time zone", async () => {
  const { entries } = await parse(day("2026-12-01"));
  assert.equal(entries[0].date, "2026-12-01");
  assert.equal(menuTopLine(entries).day, "Dec 1");
  await fails([day("2026-13-01")], /real YYYY-MM-DD date/);
});

test("an empty source or note counts as absent", async () => {
  const { entries } = await parse(day("2026-12-03", "", 'note: "   "'));
  const [first, second] = entries[0].quotes;
  assert.equal(first.source, "Seneca");
  assert.ok(!("source" in second));
  assert.ok(!("note" in entries[0]));
  const withNote = await parse(day("2026-12-03", "", "note: Why today."));
  assert.equal(withNote.entries[0].note, "Why today.");
});

test("quote lang must look like a language tag", async () => {
  const { entries } = await parse(raw("2026-12-03", "quotes:\n  - text: Một\n    lang: vi\n  - text: Two\n    lang: vi-VN"));
  assert.equal(entries[0].quotes[0].lang, "vi");
  await fails([raw("2026-12-03", "quotes:\n  - text: One\n    lang: vietnamese\n  - text: Two")], /isn't a language tag/);
});

test("menu top line: quotes of 240 characters or fewer, from the newest entry", async () => {
  const quote = (text) => `  - text: "${text}"`;
  const entry = (date, a, b) => raw(date, `quotes:\n${quote(a)}\n${quote(b)}`);
  const at240 = "a".repeat(240);
  const over = "b".repeat(241);

  const one = await parse(entry("2026-12-03", over, at240), day("2026-12-01"));
  assert.deepEqual(
    menuTopLine(one.entries).quotes.map((q) => q.text),
    [at240],
  );
  assert.equal(menuTopLine(one.entries).href, "/journal/2026-12-03");
  assert.match(one.warnings.join("\n"), /2026-12-03\.mdx: quote 1 is over 240 characters/);

  const both = await parse(entry("2026-12-03", over, over));
  assert.equal(menuTopLine(both.entries), null);
  assert.equal(menuTopLine([]), null);
  assert.equal(menuTopLine((await parse(day("2026-12-04"), day("2026-12-03"))).entries).quotes.length, 2);
});

test("reading time: body words ÷ 200, rounded up, minimum 1", async () => {
  const words = (n) => Array.from({ length: n }, (_, i) => `w${i}`).join(" ");
  const time = async (body) => (await parse(day("2026-12-03", body))).entries[0].readingTime;
  assert.equal(await time("Short."), 1);
  assert.equal(await time(words(200)), 1);
  assert.equal(await time(words(201)), 2);
  // Heading markers, link URLs and image tags don't count; code block words do.
  const syntax = [
    `## ${words(50)}`,
    `[${words(50)}](https://example.com/many/words/here)`,
    "![a very long alt text that would add many words](/journal/2026-12-03/x.webp)",
    "```",
    words(101),
    "```",
  ].join("\n\n");
  assert.equal(await time(syntax), 2); // 201 words
  assert.equal(await time(syntax.replace(words(101), words(100))), 1); // 200 words
});

test("entry images need alt text and live in /journal/<date>/", async () => {
  const D = "2026-12-03";
  await parse(day(D, `![A lion](/journal/${D}/lion.webp)`));
  await fails([day(D, `![](/journal/${D}/lion.webp)`)], /needs alt text/);
  await fails([day(D, "![A lion](/lion.webp)")], /must live in \/journal\/2026-12-03\//);
  await fails([day(D, `![A lion](/journal/${D}/../../x.webp)`)], /must live in \/journal\/2026-12-03\//);
  await assert.rejects(parseEntries([day(D, `![A lion](/journal/${D}/gone.webp)`)], () => null), /isn't in public/);
});

test("entry images over 1000px on the long side only warn", async () => {
  const withImage = (image) => parseEntries([day("2026-12-03", "![A lion](/journal/2026-12-03/lion.png)")], () => image);
  assert.match(
    (await withImage(png(800, 1200))).warnings.join(),
    /2026-12-03\.mdx: image \/journal\/2026-12-03\/lion\.png is 800×1200/,
  );
  assert.deepEqual((await withImage(png(1000, 1000))).warnings, []);
  assert.match((await withImage(new Uint8Array(8))).warnings.join(), /couldn't read the size/);
});

test("imageSize reads PNG, GIF, WebP (VP8X, VP8L, VP8) and JPEG headers", () => {
  const riff = (chunk, n, write) =>
    bytes(n, (v, ascii) => {
      ascii(0, "RIFF");
      ascii(8, "WEBP");
      ascii(12, chunk);
      write(v);
    });
  const cases = [
    png(1200, 800),
    bytes(10, (v, ascii) => (ascii(0, "GIF89a"), v.setUint16(6, 1200, true), v.setUint16(8, 800, true))),
    riff("VP8X", 31, (v) => (v.setUint32(24, 1199, true), v.setUint32(27, 799, true))),
    riff("VP8L", 25, (v) => (v.setUint8(20, 0x2f), v.setUint32(21, 1199 | (799 << 14), true))),
    riff("VP8 ", 30, (v) => (v.setUint16(26, 1200, true), v.setUint16(28, 800, true))),
    // SOI, an 16-byte APP0 segment to skip, then SOF0: length, precision, height, width.
    bytes(31, (v) => {
      v.setUint16(0, 0xffd8);
      v.setUint16(2, 0xffe0);
      v.setUint16(4, 16);
      v.setUint16(20, 0xffc0);
      v.setUint16(22, 17);
      v.setUint16(25, 800);
      v.setUint16(27, 1200);
    }),
  ];
  for (const b of cases) assert.deepEqual(imageSize(b), { width: 1200, height: 800 });
  assert.equal(imageSize(new Uint8Array([0xff, 0xd8, 0xff])), null); // truncated JPEG
  assert.equal(imageSize(new TextEncoder().encode("<svg/>")), null);
});

test("unknown frontmatter fields fail, including inside a quote", async () => {
  await fails([day("2026-12-03", "", "sorce: Seneca")], /2026-12-03\.mdx: unknown field "sorce"/);
  await fails([day("2026-12-03", "", "excerpt: Now computed.")], /unknown field "excerpt"/);
  await fails([raw("2026-12-03", "quotes:\n  - text: One\n    sorce: Seneca\n  - text: Two")], /quote 1: unknown field "sorce"/);
});

test("RESERVED_IDS lists every id=\"…\" literal in src/", () => {
  const src = path.join(import.meta.dirname, "..");
  const ids = fs
    .readdirSync(src, { recursive: true })
    .filter((f) => f.endsWith(".tsx"))
    .flatMap((f) => [...fs.readFileSync(path.join(src, f), "utf8").matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]));
  assert.ok(ids.includes("main") && ids.includes("contact"), "the scan found the known ids");
  for (const id of ids) assert.ok(RESERVED_IDS.includes(id), `add "${id}" to RESERVED_IDS in journal.ts`);
});

test("folded month label counts entries", async () => {
  const { entries } = await parse(day("2026-11-20"), day("2026-11-02"));
  assert.equal(monthSummary("2026-11", entries), "November 2026 · 2 entries");
  assert.equal(monthSummary("2026-11", entries.slice(1)), "November 2026 · 1 entry");
});

test("only a line that is exactly --- closes the frontmatter", async () => {
  const { entries } = await parse(raw("2026-12-03", "quotes:\n  - text: One\n    source: Foo---\n  - text: Two"));
  assert.equal(entries[0].quotes[0].source, "Foo---");
});

test("an empty folder is fine", async () => {
  assert.deepEqual((await parse()).entries, []);
});
