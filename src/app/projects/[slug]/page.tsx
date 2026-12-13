import fs from "fs";
import path from "path";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { MDXRemote } from "next-mdx-remote/rsc";
import { CaseStudyNav } from "@/components/CaseStudyNav";
import Footer from "@/components/Footer";
import { PROJECT_SLUGS } from "@/data/projects";
import { CASE_STUDY_COLUMN, CHIP, NewTabHint, TEXT_LINK } from "@/components/ui";
import { mdxComponents } from "@/components/mdx";
import { remarkHeadingIds } from "@/lib/journal";

type ProjectMeta = {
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

function isValidMeta(value: unknown): value is ProjectMeta {
  if (!value || typeof value !== "object") return false;
  const v = value as Record<string, unknown>;
  return (
    typeof v.slug === "string" &&
    typeof v.title === "string" &&
    typeof v.dates === "string" &&
    typeof v.context === "string" &&
    Array.isArray(v.tags) &&
    typeof v.metrics === "string" &&
    typeof v.description === "string" &&
    (v.status === "published" || v.status === "stub") &&
    (v.repo === undefined || typeof v.repo === "string")
  );
}

function getMeta(slug: string): ProjectMeta | null {
  try {
    const filePath = path.join(process.cwd(), "content", "projects", `${slug}.json`);
    const parsed: unknown = JSON.parse(fs.readFileSync(filePath, "utf-8"));
    return isValidMeta(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

function getMDXSource(slug: string): string | null {
  try {
    return fs.readFileSync(path.join(process.cwd(), "content", "projects", `${slug}.mdx`), "utf-8");
  } catch {
    return null;
  }
}

type Props = {
  params: Promise<{ slug: string }>;
};

// Only the slugs in projects.ts; any other is a 404 (like the Journal's dates).
export const dynamicParams = false;

export function generateStaticParams() {
  return PROJECT_SLUGS.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const meta = getMeta(slug);
  if (!meta) return {};
  return {
    title: `${meta.title} — Dawson Do`,
    description: meta.description,
    openGraph: {
      title: `${meta.title} — Dawson Do`,
      description: meta.description,
    },
  };
}

export default async function ProjectPage({ params }: Props) {
  const { slug } = await params;
  const meta = getMeta(slug);
  const source = getMDXSource(slug);
  // A listed slug missing its .json or .mdx is the site's 404, not an empty page.
  if (!meta || !source) return notFound();

  // One ~65ch column (measured at the 18px body size) holds the header, the article
  // and the nav, so everything lines up. 32px side padding per DESIGN.md "Layout".
  return (
    <>
      <main id="main" className={`mx-auto ${CASE_STUDY_COLUMN} px-8 pb-[88px] pt-16`}>
        <Link href="/#work" className={TEXT_LINK}>
          <span aria-hidden="true">←&nbsp;</span>Back to all work
        </Link>

        <header className="mt-10 border-b border-rule pb-10">
          <h1 className="text-[clamp(2.75rem,9vw,4rem)] font-medium leading-[1.05] tracking-[-0.02em] text-ink">
            {meta.title}
          </h1>
          <p className="mt-4 font-mono text-[0.8125rem] text-muted">
            {meta.dates} · {meta.context}
          </p>
          <ul className="mt-5 flex flex-wrap gap-2" aria-label="Technologies used">
            {meta.tags.map((tag) => (
              <li key={tag} className={CHIP}>
                {tag}
              </li>
            ))}
          </ul>
          {meta.repo && (
            <a href={meta.repo} target="_blank" rel="noopener noreferrer" className={`mt-4 ${TEXT_LINK}`}>
              View repo&nbsp;<span aria-hidden="true">↗</span>
              <NewTabHint />
            </a>
          )}
        </header>

        <article className="case-study mt-10">
          <MDXRemote
            source={source}
            components={mdxComponents}
            options={{ mdxOptions: { remarkPlugins: [remarkHeadingIds] } }}
          />
        </article>

        <CaseStudyNav currentSlug={slug} />
      </main>
      <Footer column={CASE_STUDY_COLUMN} />
    </>
  );
}
