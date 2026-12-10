import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { MDXRemote } from "next-mdx-remote/rsc";
import Footer from "@/components/Footer";
import { JournalQuote } from "@/components/JournalQuote";
import { postComponents } from "@/components/mdx";
import { TEXT_LINK } from "@/components/ui";
import { JOURNAL } from "@/data/profile";
import { formatDayYear, loadJournal, type Post } from "@/lib/journal";

type Props = { params: Promise<{ slug: string }> };

// Posts only: quote days have no page of their own, so any other slug is a 404.
export const dynamicParams = false;

const posts = async () => (await loadJournal()).filter((e): e is Post => e.kind === "post");

export async function generateStaticParams() {
  return (await posts()).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = (await posts()).find((p) => p.slug === slug);
  if (!post) return {};
  const title = JOURNAL.pageTitle(post.title);
  return {
    title,
    description: post.excerpt,
    openGraph: { title, description: post.excerpt, type: "article", publishedTime: post.date },
  };
}

const NAV_LABEL = "block font-mono text-xs text-muted";
const NAV_TITLE =
  "mt-1 block text-[1.0625rem] text-ink underline decoration-rule-2 underline-offset-4 group-hover:decoration-ink";

export default async function JournalPostPage({ params }: Props) {
  const { slug } = await params;
  const all = await posts(); // newest first
  const i = all.findIndex((p) => p.slug === slug);
  if (i === -1) return notFound();
  const post = all[i];
  const newer = all[i - 1];
  const older = all[i + 1];

  // DESIGN.md "Journal" › /journal/[slug]: a ~680px reading column, 32px side padding.
  return (
    <>
      <main id="main" className="mx-auto max-w-[calc(680px_+_4rem)] px-8 pb-[88px] pt-16">
        <Link href={`/journal#${post.slug}`} className={TEXT_LINK}>
          <span aria-hidden="true">←&nbsp;</span>
          {JOURNAL.back}
        </Link>
        <header className="mt-10">
          <p className="font-mono text-xs text-muted">
            <time dateTime={post.date}>{formatDayYear(post.date)}</time> · {JOURNAL.minRead(post.readingTime)}
          </p>
          <h1 className="mt-3 text-[clamp(2.5rem,8vw,3rem)] font-medium leading-[1.1] tracking-[-0.02em] text-ink">
            {post.title}
          </h1>
        </header>

        <article className="case-study journal-post mt-10">
          <MDXRemote source={post.body} components={postComponents} />
        </article>

        <section aria-labelledby="quotes" className="mt-18 text-center">
          <div className="flex items-center gap-4">
            <span aria-hidden="true" className="h-px flex-1 bg-rule" />
            <h2 id="quotes" className="font-mono text-xs font-normal uppercase tracking-[0.08em] text-muted">
              {JOURNAL.quotesFrom(formatDayYear(post.date))}
            </h2>
            <span aria-hidden="true" className="h-px flex-1 bg-rule" />
          </div>
          <div className="mt-8 space-y-7">
            {post.quotes.map((q, n) => (
              <JournalQuote
                key={n}
                quote={q}
                className="text-2xl italic leading-snug text-ink"
                sourceClassName="mt-2 font-mono text-xs text-muted"
              />
            ))}
          </div>
          {post.note && <p className="mt-7 text-base text-muted">{post.note}</p>}
        </section>

        {/* Posts only, skipping quote days. A missing side stays empty so the others keep
            their places; on phones the three stack in the same order. */}
        <nav
          aria-label="More journal posts"
          className="mt-12 grid gap-4 border-t border-rule pt-8 sm:grid-cols-[1fr_auto_1fr] sm:items-start"
        >
          {older ? (
            <Link href={`/journal/${older.slug}`} className="group block min-h-11">
              <span className={NAV_LABEL}>
                <span aria-hidden="true">←&nbsp;</span>
                {JOURNAL.older}
              </span>
              <span className={NAV_TITLE}>{older.title}</span>
            </Link>
          ) : (
            <span className="hidden sm:block" />
          )}
          <Link href="/journal" className={`sm:mt-1 ${TEXT_LINK}`}>
            {JOURNAL.all}
          </Link>
          {newer ? (
            <Link href={`/journal/${newer.slug}`} className="group block min-h-11 sm:text-right">
              <span className={NAV_LABEL}>
                {JOURNAL.newer}
                <span aria-hidden="true">&nbsp;→</span>
              </span>
              <span className={NAV_TITLE}>{newer.title}</span>
            </Link>
          ) : (
            <span className="hidden sm:block" />
          )}
        </nav>
      </main>
      <Footer />
    </>
  );
}
