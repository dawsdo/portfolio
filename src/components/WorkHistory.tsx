"use client";

import { motion, useReducedMotion } from "framer-motion";
import { EASE_OUT } from "@/lib/motion";

type Entry = {
  role: string;
  org: string;
  period: string;
  location: string;
  bullets: string[];
};

const ENTRIES: Entry[] = [
  {
    role: "Delivery Driver",
    org: "DoorDash & Instacart",
    period: "Nov 2025 – Present",
    location: "Birmingham, AL",
    bullets: [
      "Self-funding my education through flexible gig work while maintaining a full CS course load and building personal projects.",
    ],
  },
  {
    role: "Student Assistant",
    org: "UAB Learning Resource Center",
    period: "Oct 2024 – Nov 2025",
    location: "Birmingham, AL",
    bullets: [
      "Provided tech support across five campus buildings, diagnosing and fixing hardware, operating systems, and software problems for faculty, staff, and students using remote-desktop and ticketing tools, improving response times for support requests.",
      "Assisted with Windows and macOS system upgrades, reconfigured workstations, and troubleshot issues using deployment scripts and imaging tools, ensuring computers met security standards and minimizing downtime during upgrades.",
      "Managed inventory and tracking of institutional hardware and peripherals with an asset-management system, keeping records accurate and up to date.",
    ],
  },
];

export default function WorkHistory() {
  const prefersReducedMotion = useReducedMotion();

  const initial = prefersReducedMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 8 };
  const inView = { opacity: 1, y: 0 };
  const t = (delay: number) => ({
    duration: 0.4,
    ease: EASE_OUT,
    delay: prefersReducedMotion ? 0 : delay,
  });
  const viewport = { once: true, amount: 0.2 } as const;

  return (
    <section
      id="experience"
      className="mx-auto max-w-[1280px] px-6 py-24 sm:px-10 sm:py-32 lg:px-16"
    >
      <motion.div
        initial={initial}
        whileInView={inView}
        viewport={viewport}
        transition={t(0)}
        className="max-w-[640px]"
      >
        <p className="mb-4 font-mono text-xs uppercase tracking-widest text-ink-tertiary">
          Experience
        </p>
        <h2 className="text-[clamp(2rem,5vw,3.5rem)] font-semibold leading-[1.1] tracking-[-0.03em] text-ink">
          Work history
        </h2>
      </motion.div>

      <div className="mt-14 max-w-[640px]">
        {ENTRIES.map((entry, i) => (
          <motion.article
            key={entry.org}
            initial={initial}
            whileInView={inView}
            viewport={viewport}
            transition={t(0.05 + i * 0.05)}
            className="border-t border-hairline py-8 first:border-t-0 first:pt-0 last:pb-0"
          >
            <div className="flex flex-col gap-1 sm:flex-row sm:items-start sm:justify-between sm:gap-6">
              <div>
                <h3 className="text-[22px] font-medium leading-[1.25] tracking-[-0.4px] text-ink">
                  {entry.role}
                </h3>
                <p className="mt-1 text-[15px] leading-[1.5] text-ink-muted">
                  {entry.org}
                </p>
              </div>
              <div className="flex shrink-0 flex-col items-start gap-0.5 sm:items-end">
                <span className="font-mono text-xs tabular-nums text-ink-subtle">
                  {entry.period}
                </span>
                <span className="font-mono text-xs text-ink-subtle">
                  {entry.location}
                </span>
              </div>
            </div>

            <ul className="mt-5 space-y-3" role="list">
              {entry.bullets.map((bullet, bi) => (
                <li
                  key={bi}
                  className="flex gap-3 text-[15px] leading-[1.6] tracking-[-0.01em] text-ink-muted"
                >
                  <span
                    className="mt-[0.45em] h-[5px] w-[5px] shrink-0 rounded-full bg-ink-tertiary"
                    aria-hidden="true"
                  />
                  <span>{bullet}</span>
                </li>
              ))}
            </ul>
          </motion.article>
        ))}
      </div>
    </section>
  );
}
