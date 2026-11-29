// Run: npm test  (Node's built-in runner; Node strips the TS types on import)
import { test } from "node:test";
import assert from "node:assert/strict";
import { splitProjectLinks } from "./linkify.ts";

const SLUGS = ["collision-cv", "cloud-files"];
const links = (text) =>
  splitProjectLinks(text, SLUGS)
    .filter((p) => p.kind === "link")
    .map((p) => p.href);

test("links exact known paths, including before punctuation and line breaks", () => {
  assert.deepEqual(links("See /projects/collision-cv."), ["/projects/collision-cv"]);
  assert.deepEqual(links("• A: /projects/cloud-files\n• B: /projects/collision-cv"), [
    "/projects/cloud-files",
    "/projects/collision-cv",
  ]);
});

test("leaves unknown, partial, and embedded paths as text", () => {
  assert.deepEqual(links("/projects/nope"), []);
  assert.deepEqual(links("/projects/cloud-files-v2"), []);
  assert.deepEqual(links("/projects/cloud-files/edit"), []);
  assert.deepEqual(links("https://evil.example/projects/cloud-files"), []);
  assert.deepEqual(links("/projects/Cloud-Files"), []);
});

test("round-trips the full text with no characters lost", () => {
  const text = "Try /projects/collision-cv or <b>/projects/x</b>!";
  assert.equal(
    splitProjectLinks(text, SLUGS)
      .map((p) => p.text)
      .join(""),
    text,
  );
});
