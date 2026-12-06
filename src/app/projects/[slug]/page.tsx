import fs from "fs";
import path from "path";
import { notFound } from "next/navigation";
import Link from "next/link";
import { MDXRemote } from "next-mdx-remote/rsc";
import { CaseStudyNav } from "@/components/CaseStudyNav";
import { PROJECT_SLUGS } from "@/data/projects";
import { NewTabHint } from "@/components/ui";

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
    const filePath = path.join(
      process.cwd(),
      "content",
      "projects",
      `${slug}.json`
    );
    const parsed: unknown = JSON.parse(fs.readFileSync(filePath, "utf-8"));
    return isValidMeta(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

function getMDXSource(slug: string): string | null {
  try {
    const filePath = path.join(
      process.cwd(),
      "content",
      "projects",
      `${slug}.mdx`
    );
    return fs.readFileSync(filePath, "utf-8");
  } catch {
    return null;
  }
}

const mdxComponents = {
  h2: ({ children }: { children: React.ReactNode }) => (
    <h2 className="mt-10 mb-4 text-[22px] font-medium leading-[1.25] tracking-[-0.4px] text-ink">
      {children}
    </h2>
  ),
  h3: ({ children }: { children: React.ReactNode }) => (
    <h3 className="mt-8 mb-3 text-lg font-medium leading-[1.4] tracking-[-0.01em] text-ink">
      {children}
    </h3>
  ),
  p: ({ children }: { children: React.ReactNode }) => (
    <p className="mb-6 text-lg leading-[1.5] tracking-[-0.01em] text-ink-2">
      {children}
    </p>
  ),
  a: ({
    href,
    children,
  }: {
    href?: string;
    children: React.ReactNode;
  }) => (
    <a
      href={href}
      className="text-ink underline decoration-rule-2 underline-offset-2 transition-colors duration-(--motion-lift) ease-(--motion-ease) hover:decoration-ink"
    >
      {children}
    </a>
  ),
  ul: ({ children }: { children: React.ReactNode }) => (
    <ul className="mb-6 list-disc space-y-2 pl-6 text-lg leading-[1.5] tracking-[-0.01em] text-ink-2">
      {children}
    </ul>
  ),
  ol: ({ children }: { children: React.ReactNode }) => (
    <ol className="mb-6 list-decimal space-y-2 pl-6 text-lg leading-[1.5] tracking-[-0.01em] text-ink-2">
      {children}
    </ol>
  ),
  code: ({ children }: { children: React.ReactNode }) => (
    <code className="rounded border border-rule bg-card px-1.5 py-0.5 font-mono text-[13px] text-ink-2">
      {children}
    </code>
  ),
  blockquote: ({ children }: { children: React.ReactNode }) => (
    <blockquote className="mb-6 border-l-2 border-rule-2 pl-4 italic text-muted">
      {children}
    </blockquote>
  ),
  hr: () => <hr className="my-8 border-0 border-t border-rule" />,
  strong: ({ children }: { children: React.ReactNode }) => (
    <strong className="font-semibold text-ink">{children}</strong>
  ),
};

type Props = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return PROJECT_SLUGS.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Props) {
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

  return (
    <main id="main">
      {/* Back link */}
      <nav className="mx-auto max-w-[960px] px-6 pt-8 sm:px-10 sm:pt-10 lg:px-16">
        <Link
          href="/#work"
          className="inline-flex items-center gap-1.5 rounded-sm text-sm text-muted transition-colors duration-(--motion-lift) ease-(--motion-ease) hover:text-ink"
        >
          ← Back to all work
        </Link>
      </nav>

      {/* Project hero */}
      <header className="mx-auto max-w-[960px] px-6 pb-10 pt-10 sm:px-10 lg:px-16">
        <h1 className="text-[40px] font-semibold leading-[1.15] tracking-[-1.0px] text-ink">
          {meta.title}
        </h1>
        <p className="mt-3 font-mono text-xs text-muted">
          {meta.dates} · {meta.context}
        </p>
        <ul
          className="mt-5 flex flex-wrap gap-1.5"
          aria-label="Technologies used"
        >
          {meta.tags.map((tag) => (
            <li
              key={tag}
              className="inline-flex items-center rounded-md border border-rule bg-card px-2.5 py-1 text-xs text-ink-2"
            >
              {tag}
            </li>
          ))}
        </ul>
        {meta.repo && (
          <a
            href={meta.repo}
            target="_blank"
            rel="noreferrer"
            className="mt-5 inline-flex items-center gap-1.5 rounded-sm text-sm text-muted transition-colors duration-(--motion-lift) ease-(--motion-ease) hover:text-ink"
          >
            View repo <span aria-hidden="true">↗</span>
            <NewTabHint />
          </a>
        )}
      </header>

      {/* Divider */}
      <div className="mx-auto max-w-[960px] px-6 sm:px-10 lg:px-16">
        <hr className="border-0 border-t border-rule" />
      </div>

      {/* Prose */}
      <article className="mx-auto max-w-[720px] px-6 py-12 sm:px-10 sm:py-16 lg:px-16">
        {source ? (
          <MDXRemote source={source} components={mdxComponents} />
        ) : (
          <p className="text-lg text-muted">Content not found.</p>
        )}
      </article>

      <CaseStudyNav currentSlug={slug} />
    </main>
  );
}
