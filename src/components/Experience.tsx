import { EXPERIENCE } from "@/data/experience";
import { SECTION, SectionLabel } from "@/components/ui";

export default function Experience() {
  return (
    <section id="experience" className={SECTION}>
      <SectionLabel>03 · Experience</SectionLabel>
      <ul className="mt-8 divide-y divide-rule">
        {EXPERIENCE.map((row) => (
          <li key={row.title} className="flex flex-wrap items-center gap-x-4 gap-y-1 py-5">
            <span
              aria-hidden="true"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[6px] border border-rule bg-card font-mono text-[0.6875rem] text-ink-2"
            >
              {row.monogram}
            </span>
            <div className="min-w-0 flex-1">
              <h3 className="text-[1.1875rem] font-medium leading-[1.3] text-ink">{row.title}</h3>
              <p className="text-base text-ink-2">{row.org}</p>
            </div>
            <p className="basis-full pl-14 font-mono text-xs text-muted sm:basis-auto sm:pl-0">
              {row.dates}
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}
