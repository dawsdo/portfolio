import type { Quote } from "@/lib/journal";
import { JOURNAL } from "@/data/profile";

/** One Journal quote and its source line ("— Seneca", left out without a source). */
export function JournalQuote({
  quote,
  className,
  sourceClassName,
}: {
  quote: Quote;
  className: string;
  sourceClassName: string;
}) {
  return (
    <figure>
      <blockquote lang={quote.lang} className={className}>
        <p>{quote.text}</p>
      </blockquote>
      {quote.source && <figcaption className={sourceClassName}>{JOURNAL.source(quote.source)}</figcaption>}
    </figure>
  );
}
