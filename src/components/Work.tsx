import Link from "next/link";
import { Lock } from "lucide-react";
import { FEATURED, PROJECTS } from "@/data/projects";
import { GITHUB } from "@/data/profile";
import { NewTabHint, Placeholder, SECTION, SectionLabel, TEXT_LINK } from "@/components/ui";
import QuickLog from "@/components/QuickLog";
import ProjectHoverList from "@/components/ProjectHoverList";

function FeaturedProject() {
  const project = PROJECTS[0];
  const { callout, privacy, metric, stack, liveSite } = FEATURED;

  return (
    <article className="mt-10 rounded-[6px] border border-rule bg-card p-7">
      <div className="media-row relative">
        <Placeholder className="h-[330px]">{project.media}</Placeholder>
        <div className="callout absolute -bottom-5 right-3 w-[min(260px,80%)] rounded-[6px] border border-rule bg-card p-4">
          <p className="font-mono text-[0.6875rem] uppercase tracking-[0.08em] text-muted">
            {callout.label}
          </p>
          <p className="mt-1 text-[2.5rem] font-medium leading-none text-ink">{callout.figure}</p>
          <p className="mt-2 text-sm leading-[1.45] text-ink-2">{callout.text}</p>
        </div>
      </div>

      <div className="mt-12 grid gap-10 md:grid-cols-[1.25fr_1fr]">
        <div>
          <p className="font-mono text-xs text-muted">{project.meta}</p>
          <h3 className="mt-2 text-[2.125rem] font-medium leading-[1.15] text-ink">{project.title}</h3>
          <p className="mt-3 text-[1.0625rem] leading-[1.55] text-ink-2">{project.description}</p>

          <p className="mt-5 flex gap-2 text-[0.9375rem] leading-[1.5] text-ink-2">
            <Lock aria-hidden="true" size={14} strokeWidth={1.75} className="mt-[5px] shrink-0 text-ink" />
            <span>
              <span className="font-mono text-xs text-ink">Privacy ·</span> {privacy}
            </span>
          </p>
          <p className="mt-3 font-mono text-[0.8125rem] text-muted">{metric}</p>
          <p className="mt-1 font-mono text-[0.8125rem] text-muted">{stack.join(" · ")}</p>

          <div className="mt-4 flex flex-wrap gap-x-6">
            <Link href={`/projects/${project.slug}`} className={TEXT_LINK}>
              Read the case study →
            </Link>
            <a href={liveSite} target="_blank" rel="noopener noreferrer" className={TEXT_LINK}>
              Live site&nbsp;<span aria-hidden="true">↗</span>
              <NewTabHint />
            </a>
          </div>
        </div>

        <QuickLog />
      </div>
    </article>
  );
}

export default function Work() {
  return (
    <section id="work" className={SECTION}>
      <SectionLabel>01 · Selected work</SectionLabel>
      <FeaturedProject />
      <ProjectHoverList projects={PROJECTS.slice(1)} />
      <p className="mt-10 font-mono text-[0.8125rem] text-muted">
        Everything else ·{" "}
        <a href={GITHUB.href} target="_blank" rel="noopener noreferrer" className={TEXT_LINK}>
          {GITHUB.display}&nbsp;<span aria-hidden="true">↗</span>
          <NewTabHint />
        </a>
      </p>
    </section>
  );
}
