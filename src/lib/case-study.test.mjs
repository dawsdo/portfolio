import { after, test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { loadCaseStudy } from "./case-study.ts";
import { PROJECT_SLUGS } from "../data/projects.ts";

const META = {
  slug: "demo",
  title: "Demo",
  dates: "2026",
  context: "Solo",
  tags: ["Go"],
  metrics: "",
  description: "A demo.",
  status: "published",
};

// A throwaway content/projects folder: `files` maps a filename to its text.
const dirs = [];
after(() => dirs.forEach((dir) => fs.rmSync(dir, { recursive: true, force: true })));
const fixture = (files) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "case-study-"));
  dirs.push(dir);
  for (const [name, text] of Object.entries(files)) fs.writeFileSync(path.join(dir, name), text);
  return dir;
};

test("a listed slug with .json and .mdx loads", () => {
  const dir = fixture({ "demo.json": JSON.stringify(META), "demo.mdx": "## Hello" });
  assert.deepEqual(loadCaseStudy("demo", ["demo"], dir), { meta: META, source: "## Hello" });
});

test("a listed slug with .json but no .mdx loads nothing (the page 404s)", () => {
  const dir = fixture({ "demo.json": JSON.stringify(META) });
  assert.equal(loadCaseStudy("demo", ["demo"], dir), null);
});

test("an unlisted slug loads nothing, even when its files exist", () => {
  const dir = fixture({ "demo.json": JSON.stringify(META), "demo.mdx": "## Hello" });
  assert.equal(loadCaseStudy("demo", ["other"], dir), null);
  assert.equal(loadCaseStudy("../demo", ["demo"], dir), null);
});

test("malformed meta loads nothing", () => {
  const dir = fixture({ "demo.json": JSON.stringify({ ...META, status: "draft" }), "demo.mdx": "x" });
  assert.equal(loadCaseStudy("demo", ["demo"], dir), null);
  fs.writeFileSync(path.join(dir, "demo.json"), "{ not json");
  assert.equal(loadCaseStudy("demo", ["demo"], dir), null);
});

// The real content: every card on the home page links to a case study that exists.
test("every slug in projects.ts has a loadable case study", () => {
  for (const slug of PROJECT_SLUGS) {
    assert.equal(loadCaseStudy(slug, PROJECT_SLUGS)?.meta.slug, slug, slug);
  }
});
