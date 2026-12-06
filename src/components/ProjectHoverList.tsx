"use client";

import Link from "next/link";
import { useRef, useState, type KeyboardEvent } from "react";
import type { Project } from "@/data/projects";
import { Placeholder, TEXT_LINK } from "@/components/ui";

// APG tabs with automatic activation: hover, focus or click a name to swap the preview;
// ↑/↓ (and ←/→, Home, End) move between names, Tab goes to the panel's link. Every
// panel is in the server HTML (inactive ones carry `hidden`); with JS off a <noscript>
// style shows them all. The fade only runs after the first interaction.
export default function ProjectHoverList({ projects }: { projects: readonly Project[] }) {
  const [active, setActive] = useState(0);
  const [touched, setTouched] = useState(false);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const show = (i: number) => {
    setActive(i);
    setTouched(true);
  };
  const n = projects.length;

  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
    const target = {
      ArrowDown: (i + 1) % n,
      ArrowRight: (i + 1) % n,
      ArrowUp: (i - 1 + n) % n,
      ArrowLeft: (i - 1 + n) % n,
      Home: 0,
      End: n - 1,
    }[e.key];
    if (target === undefined) return;
    e.preventDefault();
    tabs.current[target]?.focus(); // onFocus selects it
  };

  return (
    <div className="mt-16 grid gap-8 md:grid-cols-[1fr_1.15fr] md:gap-12">
      <div role="tablist" aria-label="Other projects" aria-orientation="vertical" className="flex flex-col items-start">
        {projects.map((p, i) => (
          <button
            key={p.slug}
            ref={(el) => {
              tabs.current[i] = el;
            }}
            type="button"
            role="tab"
            id={`project-tab-${p.slug}`}
            aria-selected={i === active}
            aria-controls={`project-panel-${p.slug}`}
            tabIndex={i === active ? 0 : -1}
            // Hover selects only; it never moves focus (WCAG 3.2.1). The focus ring and the
            // ink "selected" style are separate indicators and may sit on different names.
            onMouseEnter={() => show(i)}
            onFocus={() => show(i)}
            onClick={() => show(i)}
            onKeyDown={(e) => onKeyDown(e, i)}
            className={`min-h-11 cursor-pointer py-1 text-left text-[1.875rem] font-medium leading-[1.2] ${
              i === active ? "text-ink" : "text-muted hover:text-ink"
            }`}
          >
            {p.title}
          </button>
        ))}
      </div>

      {/* Without JavaScript the names can't switch panels, so show every panel, stacked
          in the preview column. The rule sits in Tailwind's `base` layer because the
          preflight hides [hidden] with a layered !important, which beats any unlayered
          rule; inside the same layer the more specific selector wins. */}
      <noscript>
        <style>{`@layer base{[role="tabpanel"][hidden]{display:block!important}}@media (min-width:48rem){[role="tabpanel"]{grid-column:2}}`}</style>
      </noscript>

      {projects.map((p, i) => (
        <div
          key={p.slug}
          role="tabpanel"
          id={`project-panel-${p.slug}`}
          aria-labelledby={`project-tab-${p.slug}`}
          hidden={i !== active}
          className={touched && i === active ? "swap-in" : undefined}
        >
          <Placeholder className="h-[230px]">{p.media}</Placeholder>
          <p className="mt-4 font-mono text-xs text-muted">{p.meta}</p>
          <p className="mt-2 text-[1.0625rem] leading-[1.55] text-ink-2">{p.description}</p>
          <Link href={`/projects/${p.slug}`} className={`mt-2 ${TEXT_LINK}`}>
            Read the case study →
          </Link>
        </div>
      ))}
    </div>
  );
}
