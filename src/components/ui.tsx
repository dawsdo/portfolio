// Small shared pieces of the Paper & Ink home page.

import type { ReactNode } from "react";

/** One home section: single 880px column, 32px side padding, 88px bottom padding. */
export const SECTION = "mx-auto max-w-[880px] px-8 pb-[88px]";

/**
 * Narrower reading columns (max-width includes the 32px side padding). Each page's
 * <main> and its <Footer column> share one, so the footer lines up with the page.
 * The case study's 65ch is measured at its 18px body size, hence text-lg.
 */
export const CASE_STUDY_COLUMN = "max-w-[calc(65ch_+_4rem)] text-lg";
export const JOURNAL_DAY_COLUMN = "max-w-[calc(680px_+_4rem)]";

/** Standalone mono link with a 44px touch target. */
export const TEXT_LINK =
  "inline-flex min-h-11 items-center font-mono text-[0.8125rem] text-ink underline decoration-rule-2 underline-offset-4 hover:decoration-ink";

/** Toolkit-style pill (DESIGN.md "Toolkit"): mono 12px, 1px rule, fully rounded. */
export const CHIP = "rounded-full border border-rule px-3 py-1.5 font-mono text-xs text-ink-2";

/** Screen-reader-only cue for links with target="_blank" (the visible cue is "↗"). */
export function NewTabHint() {
  return <span className="sr-only"> (opens in new tab)</span>;
}

/** "01 · Selected work ————" — mono label followed by a rule filling the row. */
// `after` goes at the end of the row (the Journal's month chevron).
export function SectionLabel({ children, after }: { children: string; after?: ReactNode }) {
  return (
    <h2 className="flex items-center gap-4 font-mono text-xs font-normal uppercase tracking-[0.08em] text-muted">
      {/* May wrap: a folded Journal month's label is long on phones. */}
      <span className="min-w-0">{children}</span>
      <span aria-hidden="true" className="h-px flex-1 bg-rule" />
      {after}
    </h2>
  );
}

/** Dashed slot for media that doesn't exist yet; shows the CONTENT.md placeholder text. */
export function Placeholder({ children, className = "" }: { children: string; className?: string }) {
  return (
    <div
      className={`flex items-center justify-center rounded-[6px] border border-dashed border-rule-2 bg-paper p-4 text-center font-mono text-xs text-muted ${className}`}
    >
      {children}
    </div>
  );
}
