import Link from "next/link";
import { PROJECTS } from "@/data/projects";
import { TEXT_LINK } from "@/components/ui";

const LABEL = "block font-mono text-xs text-muted";
const TITLE =
  "mt-1 block text-xl text-ink underline decoration-rule-2 underline-offset-4 group-hover:decoration-ink";

/** Previous / Back to all work / Next, in src/data/projects.ts order (wraps at the ends). */
export function CaseStudyNav({ currentSlug }: { currentSlug: string }) {
  const i = PROJECTS.findIndex((p) => p.slug === currentSlug);
  if (i === -1) return null;
  const n = PROJECTS.length;
  const prev = PROJECTS[(i - 1 + n) % n];
  const next = PROJECTS[(i + 1) % n];

  return (
    <nav
      aria-label="More case studies"
      className="mt-16 grid gap-6 border-t border-rule pt-8 sm:grid-cols-[1fr_auto_1fr] sm:items-start"
    >
      <Link href={`/projects/${prev.slug}`} className="group">
        <span className={LABEL}>
          <span aria-hidden="true">←&nbsp;</span>Previous
        </span>
        <span className={TITLE}>{prev.title}</span>
      </Link>
      <Link href="/#work" className={`${TEXT_LINK} sm:mt-1`}>
        Back to all work
      </Link>
      <Link href={`/projects/${next.slug}`} className="group sm:text-right">
        <span className={LABEL}>
          Next<span aria-hidden="true">&nbsp;→</span>
        </span>
        <span className={TITLE}>{next.title}</span>
      </Link>
    </nav>
  );
}
