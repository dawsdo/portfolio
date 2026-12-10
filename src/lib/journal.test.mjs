import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { imageSize, menuTopLine, monthSummary, parseEntries, readDate, RESERVED_IDS } from "./journal.ts";

// Builds an .mdx source from frontmatter lines and an optional body.
const mdx = (frontmatter, body = "") => `---\n${frontmatter.trim()}\n---\n${body}`;
const QUOTES = `
quotes:
  - text: "First quote"
    source: Seneca
  - text: "Second quote"
    source:`;
const day = (date, extra = "") => ({ name: `${date}.mdx`, source: mdx(`date: ${date}\n${QUOTES}\n${extra}`) });
const post = (slug, date, body = "Hello there.", extra = "") => ({
  name: `${slug}.mdx`,
  source: mdx(`title: A post\ndate: ${date}\nexcerpt: One line.\n${QUOTES}\n${extra}`, body),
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

test("kinds: a title makes a post, no title a quote day", async () => {
  const { entries } = await parse(day("2026-12-02"), post("hello", "2026-12-03"));
  assert.deepEqual(
    entries.map((e) => e.kind),
    ["post", "quote-day"], // newest first
  );
  assert.equal(entries[0].slug, "hello");
});

test("kinds: anything in between fails", async () => {
  await fails([post("no-body", "2026-12-03", "")], /needs a body/);
  await fails([{ name: "x.mdx", source: mdx(`title: T\ndate: 2026-12-03\n${QUOTES}`, "Body.") }], /needs an excerpt/);
  await fails([{ name: "2026-12-03.mdx", source: mdx(`date: 2026-12-03\n${QUOTES}`, "A body.") }], /can't have a body/);
  await fails([day("2026-12-03", "excerpt: Nope.")], /can't have an excerpt/);
});

test("exactly two quotes, each with text", async () => {
  await fails([{ name: "2026-12-03.mdx", source: mdx("date: 2026-12-03\nquotes:\n  - text: One") }], /exactly two/);
  await fails(
    [{ name: "2026-12-03.mdx", source: mdx('date: 2026-12-03\nquotes:\n  - text: One\n  - text: "  "') }],
    /quote 2: text is empty/,
  );
});

test("one entry per date: a duplicate fails, naming both files", async () => {
  await fails([day("2026-12-03"), post("same-day", "2026-12-03")], /2026-12-03\.mdx and same-day\.mdx: two entries/);
});

test("a quote day's filename must equal its date", async () => {
  await fails([{ name: "2026-12-04.mdx", source: day("2026-12-03").source }], /filename must be its date/);
});

test("post slugs: lowercase letters, digits, hyphens; never date-shaped", async () => {
  await parse(post("why-2-lions", "2026-12-03"));
  await fails([post("Hello", "2026-12-03")], /lowercase letters, digits and hyphens/);
  await fails([post("hello_world", "2026-12-03")], /lowercase letters, digits and hyphens/);
  await fails([post("2026-12-01", "2026-12-03")], /can't be date-shaped/);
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
  const { entries } = await parse(post("hello", "2026-12-01"));
  assert.equal(entries[0].date, "2026-12-01");
  assert.equal(menuTopLine(entries).day, "Dec 1");
  await fails([day("2026-13-01")], /real YYYY-MM-DD date/);
});

test("an empty source or note counts as absent", async () => {
  const { entries } = await parse(day("2026-12-03", 'note: "   "'));
  const [first, second] = entries[0].quotes;
  assert.equal(first.source, "Seneca");
  assert.ok(!("source" in second));
  assert.ok(!("note" in entries[0]));
  const withNote = await parse(day("2026-12-03", "note: Why today."));
  assert.equal(withNote.entries[0].note, "Why today.");
});

test("quote lang must look like a language tag", async () => {
  const ok = mdx("date: 2026-12-03\nquotes:\n  - text: Một\n    lang: vi\n  - text: Two\n    lang: vi-VN");
  const { entries } = await parse({ name: "2026-12-03.mdx", source: ok });
  assert.equal(entries[0].quotes[0].lang, "vi");
  const bad = mdx("date: 2026-12-03\nquotes:\n  - text: One\n    lang: vietnamese\n  - text: Two");
  await fails([{ name: "2026-12-03.mdx", source: bad }], /isn't a language tag/);
});

test("menu top line: quotes of 240 characters or fewer, from the newest entry", async () => {
  const quote = (text) => `  - text: "${text}"`;
  const entry = (date, a, b) => ({
    name: `${date}.mdx`,
    source: mdx(`date: ${date}\nquotes:\n${quote(a)}\n${quote(b)}`),
  });
  const at240 = "a".repeat(240);
  const over = "b".repeat(241);

  const one = await parse(entry("2026-12-03", over, at240), day("2026-12-01"));
  assert.deepEqual(
    menuTopLine(one.entries).quotes.map((q) => q.text),
    [at240],
  );
  assert.equal(menuTopLine(one.entries).href, "/journal#2026-12-03");
  assert.match(one.warnings.join("\n"), /2026-12-03\.mdx: quote 1 is over 240 characters/);

  const both = await parse(entry("2026-12-03", over, over));
  assert.equal(menuTopLine(both.entries), null);
  assert.equal(menuTopLine([]), null);

  const newestPost = await parse(post("hello", "2026-12-04"), day("2026-12-03"));
  assert.equal(menuTopLine(newestPost.entries).href, "/journal/hello");
  assert.equal(menuTopLine(newestPost.entries).quotes.length, 2);
});

test("excerpts over 200 characters only warn", async () => {
  const long = { name: "x.mdx", source: mdx(`title: T\ndate: 2026-12-03\nexcerpt: ${"e".repeat(201)}\n${QUOTES}`, "Body.") };
  const { warnings } = await parse(long);
  assert.match(warnings.join("\n"), /x\.mdx: excerpt is over 200 characters/);
});

test("reading time: body words ÷ 200, rounded up, minimum 1", async () => {
  const words = (n) => Array.from({ length: n }, (_, i) => `w${i}`).join(" ");
  const time = async (body) => (await parse(post("p", "2026-12-03", body))).entries[0].readingTime;
  assert.equal(await time("Short."), 1);
  assert.equal(await time(words(200)), 1);
  assert.equal(await time(words(201)), 2);
  // Heading markers, link URLs and image tags don't count; code block words do.
  const syntax = [
    `## ${words(50)}`,
    `[${words(50)}](https://example.com/many/words/here)`,
    "![a very long alt text that would add many words](/journal/p/x.webp)",
    "```",
    words(101),
    "```",
  ].join("\n\n");
  assert.equal(await time(syntax), 2); // 201 words
  assert.equal(await time(syntax.replace(words(101), words(100))), 1); // 200 words
});

test("post images need alt text and live in /journal/<slug>/", async () => {
  await parse(post("p", "2026-12-03", "![A lion](/journal/p/lion.webp)"));
  await fails([post("p", "2026-12-03", "![](/journal/p/lion.webp)")], /needs alt text/);
  await fails([post("p", "2026-12-03", "![A lion](/lion.webp)")], /must live in \/journal\/p\//);
  await fails([post("p", "2026-12-03", "![A lion](/journal/p/../../x.webp)")], /must live in \/journal\/p\//);
  await assert.rejects(
    parseEntries([post("p", "2026-12-03", "![A lion](/journal/p/gone.webp)")], () => null),
    /isn't in public/,
  );
});

test("post images over 1000px on the long side only warn", async () => {
  const withImage = (image) =>
    parseEntries([post("p", "2026-12-03", "![A lion](/journal/p/lion.png)")], () => image);
  assert.match((await withImage(png(800, 1200))).warnings.join(), /p\.mdx: image \/journal\/p\/lion\.png is 800×1200/);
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
  await fails([day("2026-12-03", "sorce: Seneca")], /2026-12-03\.mdx: unknown field "sorce"/);
  const typo = mdx("date: 2026-12-03\nquotes:\n  - text: One\n    sorce: Seneca\n  - text: Two");
  await fails([{ name: "2026-12-03.mdx", source: typo }], /quote 1: unknown field "sorce"/);
});

test("a post can't take a slug the site already uses as an element id", async () => {
  await fails([post("main", "2026-12-03")], /can't be named "main"/);
  await fails([post("contact", "2026-12-03")], /can't be named "contact"/);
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

test("folded month label pluralizes and leaves out zero counts", async () => {
  const { entries } = await parse(post("p", "2026-11-20"), day("2026-11-02"), day("2026-11-01"));
  assert.equal(monthSummary("2026-11", entries), "November 2026 · 1 post · 2 quote days");
  assert.equal(monthSummary("2026-11", entries.slice(1)), "November 2026 · 2 quote days");
});

test("only a line that is exactly --- closes the frontmatter", async () => {
  const source = mdx(`date: 2026-12-03\nquotes:\n  - text: One\n    source: Foo---\n  - text: Two`);
  const { entries } = await parse({ name: "2026-12-03.mdx", source });
  assert.equal(entries[0].quotes[0].source, "Foo---");
});

test("an empty folder is fine", async () => {
  assert.deepEqual((await parse()).entries, []);
});
