// Case-study loader for /projects/[slug]: content/projects/<slug>.json (card meta) +
// <slug>.mdx (the write-up). Pure apart from the reads, so it's unit-tested
// (case-study.test.mjs); like tet.ts it takes the slug list as an argument, because
// Node's type stripping can't resolve the extensionless imports tsc wants.

import fs from "node:fs";
import path from "node:path";

export const PROJECTS_DIR = path.join(process.cwd(), "content", "projects");

export type ProjectMeta = {
  slug: string;
  title: string;
  dates: string;
  context: string;
  tags: string[];
  metrics: string;
  description: string;
  status: "published" | "stub";
  repo?: string;
};

export type CaseStudy = { meta: ProjectMeta; source: string };

function isValidMeta(value: unknown): value is ProjectMeta {
  if (!value || typeof value !== "object") return false;
  const v = value as Record<string, unknown>;
  return (
    typeof v.slug === "string" &&
    typeof v.title === "string" &&
    typeof v.dates === "string" &&
    typeof v.context === "string" &&
    Array.isArray(v.tags) &&
    v.tags.every((t) => typeof t === "string") &&
    typeof v.metrics === "string" &&
    typeof v.description === "string" &&
    (v.status === "published" || v.status === "stub") &&
    (v.repo === undefined || typeof v.repo === "string")
  );
}

const read = (file: string) => {
  try {
    return fs.readFileSync(file, "utf8");
  } catch {
    return null;
  }
};

/**
 * The case study for `slug`, or null when the slug isn't in `listed` (projects.ts) or
 * either file is missing or its meta is malformed. The page turns null into notFound().
 */
export function loadCaseStudy(slug: string, listed: readonly string[], dir = PROJECTS_DIR): CaseStudy | null {
  // The list check also keeps a crafted slug ("../x") from reaching the filesystem.
  if (!listed.includes(slug)) return null;
  const json = read(path.join(dir, `${slug}.json`));
  const source = read(path.join(dir, `${slug}.mdx`));
  if (json === null || source === null) return null;
  try {
    const meta: unknown = JSON.parse(json);
    return isValidMeta(meta) ? { meta, source } : null;
  } catch {
    return null;
  }
}
