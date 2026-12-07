import { TOOLKIT } from "@/data/skills";
import { CHIP, SECTION, SectionLabel } from "@/components/ui";

export default function Toolkit() {
  return (
    <section id="toolkit" className={SECTION}>
      <SectionLabel>04 · Toolkit</SectionLabel>
      <ul className="mt-8 flex flex-wrap gap-2">
        {TOOLKIT.map((tool) => (
          <li key={tool} className={CHIP}>
            {tool}
          </li>
        ))}
      </ul>
    </section>
  );
}
