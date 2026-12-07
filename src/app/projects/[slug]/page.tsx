import fs from "fs";
import path from "path";
import { Children, type ReactNode } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { MDXRemote } from "next-mdx-remote/rsc";
import { CaseStudyNav } from "@/components/CaseStudyNav";
import Footer from "@/components/Footer";
import { PROJECT_SLUGS } from "@/data/projects";
import { CHIP, NewTabHint, TEXT_LINK } from "@/components/ui";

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

// Typography for the MDX lives in globals.css (.case-study). The only component
// overrides mark Dawson's "[placeholder: …]" notes in the placeholder style the home
// page uses for missing facts (mono 13px, muted), so they read as notes, not prose.
const PLACEHOLDER = /(\[placeholder[^\]]*\])/;
const markPlaceholders = (children: ReactNode) =>
  Children.map(children, (child) =>
    typeof child === "string"
      ? child.split(PLACEHOLDER).map((part, i) =>
          i % 2 ? (
            <span key={i} className="font-mono text-[0.8125rem] text-muted">
              {part}
            </span>
          ) : (
            part
          ),
        )
      : child,
  );
const mdxComponents = {
  p: ({ children }: { children?: ReactNode }) => <p>{markPlaceholders(children)}</p>,
  li: ({ children }: { children?: ReactNode }) => <li>{markPlaceholders(children)}</li>,
};

type Props = {
  params: Promise<{ slug: string }>;
};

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
  if (!meta) return notFound();

  const source = getMDXSource(slug);

  // One ~65ch column (measured at the 18px body size) holds the header, the article
  // and the nav, so everything lines up. 32px side padding per DESIGN.md "Layout".
  return (
    <>
      <main id="main" className="mx-auto max-w-[calc(65ch_+_4rem)] px-8 pb-[88px] pt-16 text-lg">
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
          {source ? <MDXRemote source={source} components={mdxComponents} /> : <p>Content not found.</p>}
        </article>

        <CaseStudyNav currentSlug={slug} />
      </main>
      <Footer />
    </>
  );
}
