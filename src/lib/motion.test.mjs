import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { cssEase, DRUM_ACCENTS, DRUM_BEAT, DRUM_FINALE, EASE_OUT } from "./motion.ts";

// DESIGN.md "The drum": one bar = soft, soft, ACCENT over 3 beats, played twice, then
// the finale head turn holds 3 beats. motion.ts times the JS side (envelope nudges, the
// finale); globals.css plays the bar. These checks keep the two on the same beat.
const BAR = 3;
const css = fs.readFileSync(path.join(process.cwd(), "src", "app", "globals.css"), "utf8");

test("globals.css plays one 3-beat bar, twice, on the shared tempo", () => {
  assert.match(css, /animation: var\(--bar-anim\) calc\(var\(--drum-beat\) \* 3\) [^;]* 2;/);
});

test("envelope nudges land on the CSS accent (75% of each bar)", () => {
  for (const name of ["drum-stick", "drum-squash"]) {
    const block = css.slice(css.indexOf(`@keyframes ${name}`)).split(/\r?\n}\r?\n/)[0];
    assert.match(block, /\b75% \{/, `${name} has no 75% accent`);
  }
  assert.deepEqual(DRUM_ACCENTS, [0, 1].map((bar) => (bar + 0.75) * BAR));
});

test("the finale follows the two bars, holds 3 beats, and the whole thing is about 2.6s", () => {
  assert.equal(DRUM_FINALE.start, 2 * BAR);
  assert.equal(DRUM_FINALE.end - DRUM_FINALE.start, BAR);
  assert.ok(Math.abs(DRUM_FINALE.end * DRUM_BEAT - 2.6) < 0.05);
});

test("cssEase writes a valid CSS cubic-bezier", () => {
  assert.equal(cssEase(EASE_OUT), "cubic-bezier(0.2, 0.8, 0.2, 1)");
});
