import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { MDXRemote } from "next-mdx-remote/rsc";
import Footer from "@/components/Footer";
import { JournalQuote } from "@/components/JournalQuote";
import { postComponents } from "@/components/mdx";
import { JOURNAL_DAY_COLUMN, TEXT_LINK } from "@/components/ui";
import { JOURNAL } from "@/data/profile";
import { formatDayYear, loadJournal, onThisDay, remarkHeadingIds } from "@/lib/journal";

type Props = { params: Promise<{ date: string }> };

// One page per entry; any other date is a 404.
export const dynamicParams = false;

export async function generateStaticParams() {
  return (await loadJournal()).map((e) => ({ date: e.date }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { date } = await params;
  const entry = (await loadJournal()).find((e) => e.date === date);
  if (!entry) return {};
  const title = JOURNAL.pageTitle(entry.title);
  // The computed excerpt, or the quotes on a day with no writing.
  const description = entry.excerpt || entry.quotes.map((q) => q.text).join(" ");
  return {
    title,
    description,
    openGraph: { title, description, type: "article", publishedTime: entry.date },
  };
}

const NAV_LABEL = "block font-mono text-xs text-muted";
const NAV_TITLE =
  "mt-1 block text-[1.0625rem] text-ink underline decoration-rule-2 underline-offset-4 group-hover:decoration-ink";

export default async function JournalDayPage({ params }: Props) {
  const { date } = await params;
  const all = await loadJournal(); // newest first
  const i = all.findIndex((e) => e.date === date);
  if (i === -1) return notFound();
  const entry = all[i];
  const newer = all[i - 1];
  const older = all[i + 1];
  const dayYear = formatDayYear(entry.date);
  const topics = onThisDay(entry);

  // DESIGN.md "Journal" › /journal/YYYY-MM-DD: a ~680px reading column, 32px side padding.
  return (
    <>
      <main id="main" className={`mx-auto ${JOURNAL_DAY_COLUMN} px-8 pb-[88px] pt-16`}>
        <Link href={`/journal#${entry.date}`} className={TEXT_LINK}>
          <span aria-hidden="true">←&nbsp;</span>
          {JOURNAL.back}
        </Link>
        <header className="mt-10">
          <p className="font-mono text-xs text-muted">
            <time dateTime={entry.date}>{dayYear}</time>
            {entry.readingTime && ` · ${JOURNAL.minRead(entry.readingTime)}`}
          </p>
          <h1 className="mt-3 text-[clamp(2.5rem,8vw,3rem)] font-medium leading-[1.1] tracking-[-0.02em] text-ink">
            {entry.title}
          </h1>
        </header>

        {/* The visible label is just "Quotes"; the section's name carries the date. */}
        <section aria-label={JOURNAL.quotesFrom(dayYear)} className="mt-12 text-center">
          <div className="flex items-center gap-4">
            <span aria-hidden="true" className="h-px flex-1 bg-rule" />
            <h2 className="font-mono text-xs font-normal uppercase tracking-[0.08em] text-muted">{JOURNAL.quotes}</h2>
            <span aria-hidden="true" className="h-px flex-1 bg-rule" />
          </div>
          <div className="mt-8 space-y-7">
            {entry.quotes.map((q, n) => (
              <JournalQuote
                key={n}
                quote={q}
                className="text-2xl italic leading-snug text-ink"
                sourceClassName="mt-2 font-mono text-xs text-muted"
              />
            ))}
          </div>
          {entry.note && <p className="mt-7 text-base text-muted">{entry.note}</p>}
        </section>

        {topics.length > 0 && (
          <nav aria-labelledby="on-this-day" className="mt-12">
            <h2 id="on-this-day" className="font-mono text-xs font-normal uppercase tracking-[0.08em] text-muted">
              {JOURNAL.onThisDay}
            </h2>
            <ol className="mt-2">
              {topics.map((t) => (
                <li key={t.id}>
                  <a
                    href={`#${t.id}`}
                    className="inline-flex min-h-11 items-center text-base text-ink underline decoration-rule-2 underline-offset-4 hover:decoration-ink"
                  >
                    {t.text}
                  </a>
                </li>
              ))}
            </ol>
          </nav>
        )}

        {entry.body && (
          <>
            <hr className="mt-12 border-rule" />
            <article className="case-study journal-post mt-12">
              <MDXRemote
                source={entry.body}
                components={postComponents}
                options={{ mdxOptions: { remarkPlugins: [remarkHeadingIds] } }}
              />
            </article>
          </>
        )}

        {/* Every day, newest to oldest. A missing side stays empty so the others keep
            their places; on phones the three stack in the same order. */}
        <nav
          aria-label="More journal entries"
          className="mt-12 grid gap-4 border-t border-rule pt-8 sm:grid-cols-[1fr_auto_1fr] sm:items-start"
        >
          {older ? (
            <Link href={`/journal/${older.date}`} className="group block min-h-11">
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
            <Link href={`/journal/${newer.date}`} className="group block min-h-11 sm:text-right">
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
      <Footer column={JOURNAL_DAY_COLUMN} />
    </>
  );
}
