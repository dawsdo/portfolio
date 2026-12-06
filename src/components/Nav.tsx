"use client";

import Link from "next/link";
import { useEffect, useRef, type KeyboardEvent } from "react";
import { RESUME_HREF, WORDMARK } from "@/data/profile";
import { NewTabHint } from "@/components/ui";

const LINKS = [
  { label: "Work", href: "/#work" },
  { label: "About", href: "/#about" },
  { label: "Experience", href: "/#experience" },
  { label: "Journal", href: "/journal" },
];

const LINK =
  "inline-flex min-h-11 min-w-11 items-center justify-center font-mono text-[0.8125rem] text-ink-2 underline-offset-4 decoration-rule-2 hover:text-ink hover:underline";

function Links({ onNavigate, className }: { onNavigate?: () => void; className: string }) {
  return (
    <ul className={className}>
      {LINKS.map(({ label, href }) => (
        <li key={href}>
          <Link href={href} onClick={onNavigate} className={LINK}>
            {label}
          </Link>
        </li>
      ))}
      <li>
        <a
          href={RESUME_HREF}
          target="_blank"
          rel="noopener noreferrer"
          onClick={onNavigate}
          className={LINK}
        >
          Résumé&nbsp;<span aria-hidden="true">↗</span>
          <NewTabHint />
        </a>
      </li>
    </ul>
  );
}

export default function Nav() {
  // The mobile menu is a native <details>, so it opens without JavaScript; JS only
  // closes it after a link is followed (same-page anchors don't reload the page).
  const menuRef = useRef<HTMLDetailsElement>(null);
  const closeMenu = () => {
    if (menuRef.current) menuRef.current.open = false;
  };
  // Escape closes the open menu and returns focus to "Menu" (disclosure convention).
  const closeOnEscape = (e: KeyboardEvent<HTMLDetailsElement>) => {
    if (e.key !== "Escape" || !e.currentTarget.open) return;
    e.currentTarget.open = false;
    e.currentTarget.querySelector("summary")?.focus();
  };
  // A click or tap anywhere outside the open menu closes it. One document listener
  // (pointerdown covers mouse, touch and pen), removed on unmount.
  useEffect(() => {
    const onPointerDown = (e: PointerEvent) => {
      const menu = menuRef.current;
      if (menu?.open && e.target instanceof Node && !menu.contains(e.target)) menu.open = false;
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, []);

  return (
    <header className="mx-auto flex max-w-[880px] items-center justify-between px-8 py-3">
      <Link
        href="/"
        className="inline-flex min-h-11 items-center font-mono text-base font-medium text-ink"
      >
        {WORDMARK}
      </Link>

      <nav aria-label="Site">
        <Links className="hidden items-center gap-6 sm:flex" />

        <details ref={menuRef} onKeyDown={closeOnEscape} className="nav-menu relative sm:hidden">
          <summary className="inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center font-mono text-[0.8125rem] text-ink">
            Menu
          </summary>
          <Links
            onNavigate={closeMenu}
            className="absolute right-0 top-full z-50 mt-1 flex w-48 flex-col rounded-[6px] border border-rule bg-card px-4 py-2"
          />
        </details>
      </nav>
    </header>
  );
}
