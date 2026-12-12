"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { TEXT_LINK } from "@/components/ui";
import { JOURNAL } from "@/data/profile";

/** Mouse and trackpad only: touch gets the plain link, with no extra tap. */
const FINE_POINTER = "(hover: hover) and (pointer: fine)";
const OPEN_DELAY_MS = 400;

const subscribe = (onChange: () => void) => {
  const mq = matchMedia(FINE_POINTER);
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
};

/**
 * A Journal row's "Read →" link with its hover preview (DESIGN.md "Journal"): after
 * ~400ms of hover or keyboard focus, a card with the day's first words opens below the
 * link (above it when there's no room). WCAG 1.4.13: the pointer can move into the
 * card, Escape closes it, and it stays until the pointer and focus leave. The card is
 * a visual extra, hidden from screen readers and out of the tab order; the link alone
 * is what assistive tech gets. `preview` is computed at build time (src/lib/journal.ts);
 * when it's empty (a body with no paragraphs) there's no card.
 */
export function ReadPreview({ href, title, preview }: { href: string; title: string; preview: string }) {
  // The server renders no card; it's added after hydration on fine-pointer devices.
  const fine = useSyncExternalStore(subscribe, () => matchMedia(FINE_POINTER).matches, () => false);
  const [open, setOpen] = useState<"below" | "above" | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const wrap = useRef<HTMLSpanElement>(null);
  const card = useRef<HTMLAnchorElement>(null);

  const show = () => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      if (!wrap.current || !card.current) return;
      // The card is laid out while hidden, so its height is known before it shows.
      const link = wrap.current.getBoundingClientRect();
      const height = card.current.offsetHeight;
      setOpen(link.bottom + height > innerHeight && link.top >= height ? "above" : "below");
    }, OPEN_DELAY_MS);
  };
  const hide = () => {
    clearTimeout(timer.current);
    setOpen(null);
  };

  useEffect(() => () => clearTimeout(timer.current), []);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && hide();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <span
      ref={wrap}
      className="relative mt-2 inline-block"
      onPointerEnter={(e) => fine && preview && e.pointerType !== "touch" && show()}
      // Stays while the link keeps keyboard focus: it closes once pointer and focus are both gone.
      onPointerLeave={(e) => !e.currentTarget.querySelector(":focus-visible") && hide()}
    >
      <Link
        href={href}
        className={TEXT_LINK}
        // Keyboard focus only: a click focuses the link too, but it's already navigating.
        onFocus={(e) => fine && preview && e.currentTarget.matches(":focus-visible") && show()}
        onBlur={hide}
      >
        {JOURNAL.read}
        <span className="sr-only">: {title}</span>
        <span aria-hidden="true">&nbsp;→</span>
      </Link>
      {fine && preview && (
        // Padding, not margin, bridges the gap to the link, so the pointer never
        // leaves the wrapper on its way into the card.
        <Link
          ref={card}
          href={href}
          tabIndex={-1}
          aria-hidden="true"
          className={`journal-preview absolute left-0 z-20 block w-[440px] max-w-[calc(100vw-4rem)] ${
            open ? "visible opacity-100" : "invisible opacity-0"
          } ${open === "above" ? "bottom-full pb-2" : "top-full pt-2"}`}
        >
          <span className="block rounded-[6px] border border-rule-2 bg-card p-5 shadow-float">
            <span className="block text-[0.9375rem] leading-relaxed text-ink-2">{preview}</span>
            <span className="mt-3 block font-mono text-xs text-ink">
              {JOURNAL.previewMore}&nbsp;→
            </span>
          </span>
        </Link>
      )}
    </span>
  );
}
