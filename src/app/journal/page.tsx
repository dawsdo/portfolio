import type { Metadata } from "next";
import Link from "next/link";
import Footer from "@/components/Footer";
import { JournalQuote } from "@/components/JournalQuote";
import OpenHashTarget from "@/components/OpenHashTarget";
import { ReadPreview } from "@/components/ReadPreview";
import { SECTION, SectionLabel } from "@/components/ui";
import { JOURNAL } from "@/data/profile";
import { formatDay, formatMonth, loadJournal, monthSummary, type Entry } from "@/lib/journal";

export const metadata: Metadata = {
  title: JOURNAL.pageTitle(JOURNAL.title),
  description: JOURNAL.intro,
};

const SOURCE = "mt-0.5 font-mono text-[0.6875rem] text-muted";

// DESIGN.md "Journal": every entry newest first, one 96px date column then the
// content; on phones the date stacks above it. A day with no writing shows no
// excerpt and no "Read →".
function Row({ entry }: { entry: Entry }) {
  const href = `/journal/${entry.date}`;
  return (
    <li id={entry.date} className="py-7 sm:grid sm:grid-cols-[96px_minmax(0,1fr)]">
      <p className="font-mono text-xs text-muted">
        <time dateTime={entry.date} className="block">
          {formatDay(entry.date)}
        </time>
        {entry.readingTime && JOURNAL.minRead(entry.readingTime)}
      </p>
      <div className="mt-2 sm:mt-0">
        <h3 className="text-[1.75rem] font-medium leading-tight text-ink">
          <Link href={href} className="underline decoration-transparent underline-offset-4 hover:decoration-rule-2">
            {entry.title}
          </Link>
        </h3>
        <div className="mt-3 space-y-1.5">
          {entry.quotes.map((q, i) => (
            <JournalQuote key={i} quote={q} className="text-[0.9375rem] italic text-muted" sourceClassName={SOURCE} />
          ))}
        </div>
        {entry.excerpt && <p className="journal-excerpt mt-4 text-[1.0625rem] text-ink-2">{entry.excerpt}</p>}
        {entry.body && (
          <div>
            <ReadPreview href={href} title={entry.title} preview={entry.preview} />
          </div>
        )}
      </div>
    </li>
  );
}

function Rows({ entries }: { entries: Entry[] }) {
  return (
    <ul className="mt-2 divide-y divide-rule">
      {entries.map((e) => (
        <Row key={e.date} entry={e} />
      ))}
    </ul>
  );
}

const Chevron = () => (
  <svg aria-hidden="true" viewBox="0 0 12 12" className="journal-chevron size-3 shrink-0">
    <path d="M2.5 4.5 6 8l3.5-3.5" fill="none" stroke="currentColor" strokeWidth="1.25" />
  </svg>
);

export default async function JournalPage() {
  const entries = await loadJournal();
  // Months in order, newest first ("YYYY-MM" → its entries).
  const months = new Map<string, Entry[]>();
  for (const e of entries) months.set(e.date.slice(0, 7), [...(months.get(e.date.slice(0, 7)) ?? []), e]);
  const [newest, ...older] = months;

  return (
    <>
      <main id="main" className={`${SECTION} pt-16`}>
        <h1 className="text-[clamp(2.75rem,9vw,4rem)] font-medium leading-[1.05] tracking-[-0.02em] text-ink">
          {JOURNAL.title}
        </h1>
        <p className="mt-4 text-lg text-ink-2">{JOURNAL.intro}</p>

        {!newest ? (
          <p className="mt-12 font-mono text-[0.8125rem] text-muted">{JOURNAL.empty}</p>
        ) : (
          <>
            <section className="mt-12">
              <SectionLabel>{formatMonth(newest[0])}</SectionLabel>
              <Rows entries={newest[1]} />
            </section>
            {/* Older months fold (native <details>, no JS); their rows stay in the HTML. */}
            {older.map(([month, monthEntries]) => (
              <details key={month} className="journal-month mt-6">
                <summary className="grid min-h-11 cursor-pointer items-center">
                  <SectionLabel after={<Chevron />}>{monthSummary(month, monthEntries)}</SectionLabel>
                </summary>
                <Rows entries={monthEntries} />
              </details>
            ))}
            <OpenHashTarget />
          </>
        )}
      </main>
      <Footer />
    </>
  );
}
