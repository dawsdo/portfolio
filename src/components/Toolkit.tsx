import { TOOLKIT } from "@/data/skills";
import { SECTION, SectionLabel } from "@/components/ui";

export default function Toolkit() {
  return (
    <section id="toolkit" className={SECTION}>
      <SectionLabel>04 · Toolkit</SectionLabel>
      <ul className="mt-8 flex flex-wrap gap-2">
        {TOOLKIT.map((tool) => (
          <li
            key={tool}
            className="rounded-full border border-rule px-3 py-1.5 font-mono text-xs text-ink-2"
          >
            {tool}
          </li>
        ))}
      </ul>
    </section>
  );
}
