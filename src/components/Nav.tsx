"use client";

import Link from "next/link";
import { MENU, PAGES, RESUME_HREF, RESUME_LABEL, WORDMARK } from "@/data/profile";
import { openMenu } from "@/lib/menu";
import { NewTabHint } from "@/components/ui";

const LINK =
  "inline-flex min-h-11 min-w-11 items-center justify-center font-mono text-[0.8125rem] text-ink-2 underline-offset-4 decoration-rule-2 hover:text-ink hover:underline";

function Links({ className }: { className: string }) {
  return (
    <ul className={className}>
      {PAGES.map(({ label, href }) => (
        <li key={href}>
          <Link href={href} className={LINK}>
            {label}
          </Link>
        </li>
      ))}
      <li>
        <a href={RESUME_HREF} target="_blank" rel="noopener noreferrer" className={LINK}>
          {RESUME_LABEL}&nbsp;<span aria-hidden="true">↗</span>
          <NewTabHint />
        </a>
      </li>
    </ul>
  );
}

// DESIGN.md "Layout" + "The menu". Wide screens show the page links. Wherever the
// hanging envelope doesn't show, a "Menu" button at the right opens the menu (on
// phones it's the only control: the menu's Pages group carries the links). It needs
// JS, so without JS phones get the old native <details> dropdown of plain links
// instead. globals.css switches them (.menu-header-btn, .nav-fallback).
export default function Nav() {
  return (
    <header className="mx-auto flex max-w-[880px] items-center justify-between px-8 py-3">
      <Link href="/" className="inline-flex min-h-11 items-center font-mono text-base font-medium text-ink">
        {WORDMARK}
      </Link>

      <nav aria-label="Site" className="flex items-center gap-6">
        <Links className="hidden items-center gap-6 sm:flex" />

        <details className="nav-fallback relative">
          <summary className="inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center font-mono text-[0.8125rem] text-ink">
            {MENU.header}
          </summary>
          <Links className="absolute right-0 top-full z-50 mt-1 flex w-48 flex-col rounded-[6px] border border-rule bg-card px-4 py-2" />
        </details>

        <button
          type="button"
          data-menu-trigger
          // detail is 0 when Enter/Space "clicked" the button, 1+ for a click or tap.
          onClick={(e) => openMenu(e.detail === 0)}
          aria-haspopup="dialog"
          aria-keyshortcuts="Meta+K Control+K"
          aria-label={MENU.button}
          className="menu-header-btn inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center font-mono text-[0.8125rem] text-ink"
        >
          {MENU.header}
        </button>
      </nav>
    </header>
  );
}
