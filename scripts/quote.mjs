// `npm run quote` (CONTENT.md "Writing workflow"): creates today's entry,
// content/journal/YYYY-MM-DD.mdx, using this machine's local date. Refuses if any
// entry already has today's date.

import fs from "node:fs";
import path from "node:path";
import { JOURNAL_DIR, MENU_QUOTE_MAX, readDate } from "../src/lib/journal.ts";

const now = new Date();
const today = [now.getFullYear(), now.getMonth() + 1, now.getDate()].map((n) => String(n).padStart(2, "0")).join("-");

// Reads just the `date:` line, so a half-written entry elsewhere doesn't block today's.
fs.mkdirSync(JOURNAL_DIR, { recursive: true });
for (const name of fs.readdirSync(JOURNAL_DIR).filter((n) => n.endsWith(".mdx"))) {
  const source = fs.readFileSync(path.join(JOURNAL_DIR, name), "utf8");
  const date = /^date:\s*["']?([\d-]+)/m.exec(source)?.[1];
  if (date && readDate(date) === today) {
    console.error(`An entry for ${today} already exists: content/journal/${name}`);
    process.exit(1);
  }
}

const file = path.join(JOURNAL_DIR, `${today}.mdx`);
const template = `---
date: ${today}
title:
quotes:
  - text: ""
    source:
  - text: ""
    source:
note:
---


`;
fs.writeFileSync(file, template, { flag: "wx" });
console.log(`Created ${path.relative(process.cwd(), file)}`);
console.log(`Quotes over ${MENU_QUOTE_MAX} characters won't appear in the menu.`);
