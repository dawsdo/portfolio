"use client";

import Link from "next/link";
import {
  useEffect,
  useEffectEvent,
  useId,
  useRef,
  useState,
  useSyncExternalStore,
  type KeyboardEvent as ReactKeyboardEvent,
  type SubmitEvent,
} from "react";
import { flushSync } from "react-dom";
import { EMAIL, JOURNAL, MENU as T, PAGES, RESUME_HREF, RESUME_LABEL, TET_DATES, TET_WISHES } from "@/data/profile";
import type { MenuJournal } from "@/lib/journal";
import { PROJECTS } from "@/data/projects";
import { FORMSPREE_URL } from "@/lib/formspree";
import { onOpenMenu, visibleMenuTrigger } from "@/lib/menu";
import { inTetSeason } from "@/lib/tet";
import { NewTabHint } from "@/components/ui";
import MenuEnvelope from "@/components/MenuEnvelope";

// DESIGN.md "The menu": the hanging envelope (MenuEnvelope.tsx), the header "Menu"
// button (Nav.tsx, via openMenu() in lib/menu.ts) and ⌘K / Ctrl+K open a native modal
// <dialog>, placed just below whichever trigger shows. showModal() gives the focus trap
// (page made inert), Escape and top-layer stacking for free; this file adds the
// shortcut, placement, backdrop click, focus return and the message form. Without JS
// neither trigger shows (globals.css, scripting: none): the header keeps plain links
// and the footer's mailto link is the way to get in touch.

type FieldName = "name" | "email" | "message";
const FIELDS: { name: FieldName; type?: string; autoComplete?: string; maxLength: number }[] = [
  { name: "name", type: "text", autoComplete: "name", maxLength: 200 },
  { name: "email", type: "email", autoComplete: "email", maxLength: 200 },
  { name: "message", maxLength: 5000 },
];

const ITEM =
  "flex min-h-11 w-full items-center rounded-[6px] px-3 text-left text-[1.0625rem] text-ink hover:bg-card-2";
const GROUP = "px-3 pb-1 pt-2 font-mono text-[0.6875rem] uppercase tracking-[0.08em] text-muted";
/** The panel's top line: the Tết wish or a Journal quote, centred over a bottom rule. */
const TOP_LINE = "border-b border-rule px-5 py-3 text-center";
const TOP_LINK = "inline-flex min-h-11 items-center underline decoration-rule-2 underline-offset-4 hover:text-ink";
const INPUT =
  "mt-1 min-h-11 w-full rounded-[6px] border border-rule bg-paper px-3 py-2 text-base text-ink aria-[invalid=true]:border-ink";

/** Case- and accent-insensitive, so "resume" finds "résumé". */
const fold = (s: string) => s.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();

const isTextField = (t: EventTarget | null) =>
  t instanceof HTMLElement && (t.isContentEditable || t.matches("input, textarea, select"));

// Tết season (DESIGN.md "The menu"): the wish shown as the panel's top line, or null
// outside the season. Decided in the browser (a prerendered page can't know today's
// date) once per page load, so the wish never changes while the page is open. In
// development, ?tet previews the season; the check compiles away in production builds.
let tetWish: string | null | undefined;
const getTetWish = () => {
  if (tetWish === undefined) {
    const preview = process.env.NODE_ENV === "development" && new URLSearchParams(location.search).has("tet");
    tetWish =
      preview || inTetSeason(new Date(), TET_DATES)
        ? TET_WISHES[Math.floor(Math.random() * TET_WISHES.length)]
        : null;
  }
  return tetWish;
};
const noSubscribe = () => () => {};
// Outside Tết the top line is one of the newest Journal entry's quotes, picked once
// per page load in the browser, the same way as the wish (the server renders none).
let pageRandom: number | undefined;
const getPageRandom = () => (pageRandom ??= Math.random());

export default function Menu({ journal }: { journal: MenuJournal }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const listViewRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const messageItemRef = useRef<HTMLButtonElement>(null);
  const downOnBackdrop = useRef(false);
  const navigating = useRef(false);
  const uid = useId();
  // Server and hydration render no wish; the browser's answer follows straight after.
  const wish = useSyncExternalStore(noSubscribe, getTetWish, () => null);
  const random = useSyncExternalStore(noSubscribe, getPageRandom, () => null);
  const { topLine } = journal;
  const quote = !wish && random !== null && topLine ? topLine.quotes[Math.floor(random * topLine.quotes.length)] : null;

  const [view, setView] = useState<"list" | "message">("list");
  const [query, setQuery] = useState("");
  const [errors, setErrors] = useState<FieldName[]>([]);
  const [sending, setSending] = useState(false);
  const [status, setStatus] = useState("");

  // Both views stay mounted (toggled with `hidden`) so a half-typed message survives
  // switching back to the list or closing the menu. flushSync commits the view change
  // before we move focus into it. Keyboard opens focus the search box; tap/click opens
  // focus the panel itself, so a phone doesn't raise its keyboard over the list
  // (typing still reaches the search box via onListKeyDown).
  const open = (fromKeyboard: boolean) => {
    const dialog = dialogRef.current;
    if (!dialog || dialog.open) return;
    flushSync(() => {
      setView("list");
      setQuery("");
      setStatus("");
    });
    // Just below the visible trigger, right edges aligned. globals.css (.menu-panel)
    // clamps these so the panel always stays inside the viewport.
    const box = visibleMenuTrigger()?.getBoundingClientRect();
    dialog.style.setProperty("--menu-top", `${Math.max(16, (box?.bottom ?? 0) + 8)}px`);
    dialog.style.setProperty("--menu-right", `${box ? document.documentElement.clientWidth - box.right : 16}px`);
    navigating.current = false;
    dialog.showModal();
    (fromKeyboard ? searchRef.current : dialog)?.focus();
  };
  const close = () => dialogRef.current?.close();
  // Following a link moves the reader on, so focus doesn't jump back to the trigger.
  const go = () => {
    navigating.current = true;
    close();
  };
  const showForm = () => {
    flushSync(() => {
      setView("message");
      setStatus("");
    });
    (formRef.current?.elements.namedItem("name") as HTMLInputElement | null)?.focus();
  };
  const showList = () => {
    flushSync(() => setView("list"));
    messageItemRef.current?.focus();
  };

  // ⌘K (Mac) / Ctrl+K toggles the menu, except while typing in a text field outside it.
  // useEffectEvent reads fresh props/state without re-subscribing the listener.
  const onShortcut = useEffectEvent((e: KeyboardEvent) => {
    if (e.key.toLowerCase() !== "k" || !(e.metaKey || e.ctrlKey) || e.altKey || e.shiftKey) return;
    const dialog = dialogRef.current;
    if (!dialog || (isTextField(e.target) && !dialog.contains(e.target as Node))) return;
    e.preventDefault();
    if (dialog.open) close();
    else open(true);
  });
  const onOpenRequest = useEffectEvent(open);
  useEffect(() => {
    window.addEventListener("keydown", onShortcut);
    const offOpen = onOpenMenu(onOpenRequest); // the header "Menu" button
    return () => {
      window.removeEventListener("keydown", onShortcut);
      offOpen();
    };
  }, []);

  // List view only. Up/Down move focus through the search box and the visible items,
  // wrapping at the ends; Enter then follows the focused link or button natively. Tab
  // still works, since every item stays in the tab order. Typing while an item or the
  // panel is focused sends the character to the search box (Space is left alone: it
  // presses the button).
  const onListKeyDown = (e: ReactKeyboardEvent<HTMLDialogElement>) => {
    const search = searchRef.current;
    if (view !== "list") return;
    if (
      search &&
      e.target !== search &&
      e.key.length === 1 &&
      e.key !== " " &&
      !e.ctrlKey &&
      !e.metaKey &&
      !e.altKey
    ) {
      e.preventDefault();
      flushSync(() => setQuery((q) => q + e.key));
      search.focus();
      search.setSelectionRange(search.value.length, search.value.length);
      return;
    }
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    e.preventDefault();
    const stops = [...(listViewRef.current?.querySelectorAll<HTMLElement>("input, a, button") ?? [])];
    const i = stops.indexOf(document.activeElement as HTMLElement);
    const down = e.key === "ArrowDown";
    // From the panel itself (i = -1): Down goes to the first stop, Up to the last.
    stops[i < 0 && !down ? stops.length - 1 : (i + (down ? 1 : -1) + stops.length) % stops.length]?.focus();
  };

  const show = (label: string) => fold(label).includes(fold(query.trim()));
  const pages = PAGES.filter((p) => show(p.label));
  const resumePage = show(RESUME_LABEL);
  const projects = PROJECTS.filter((p) => show(p.title));
  // Journal posts appear only in search results, never in the unfiltered menu.
  const posts = query.trim() ? journal.posts.filter((p) => show(p.title)) : [];
  const actions = { copy: show(T.copyEmail), resume: show(T.resume), message: show(T.message) };
  const anyAction = actions.copy || actions.resume || actions.message;

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL);
      setStatus(T.status.copied);
    } catch {
      setStatus(T.status.copyFailed);
    }
  };

  const send = async (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (sending) return;
    const form = e.currentTarget;
    const field = (n: FieldName) => form.elements.namedItem(n) as HTMLInputElement | HTMLTextAreaElement;
    const bad = FIELDS.map((f) => f.name).filter((n) => !field(n).value.trim() || !field(n).validity.valid);
    setErrors(bad);
    if (bad.length) {
      field(bad[0]).focus();
      return;
    }
    setSending(true);
    setStatus(T.status.sending);
    try {
      const res = await fetch(FORMSPREE_URL, {
        method: "POST",
        body: new FormData(form),
        headers: { Accept: "application/json" },
      });
      if (!res.ok) throw new Error(String(res.status));
      form.reset();
      setStatus(T.status.sent);
    } catch {
      // Fields are uncontrolled and untouched here, so what they typed stays put.
      setStatus(T.status.failed);
    } finally {
      setSending(false);
    }
  };

  return (
    <>
      <MenuEnvelope tet={wish !== null} onOpen={open} />

      <dialog
        ref={dialogRef}
        aria-label={T.dialog}
        tabIndex={-1}
        onKeyDown={onListKeyDown}
        // preventScroll: the header button isn't fixed, and focusing it mustn't scroll.
        onClose={() => {
          if (!navigating.current) visibleMenuTrigger()?.focus({ preventScroll: true });
        }}
        // Close only when both press and release land on the backdrop, so a text
        // selection dragged out of the panel doesn't close it.
        onPointerDown={(e) => (downOnBackdrop.current = e.target === e.currentTarget)}
        onClick={(e) => {
          if (downOnBackdrop.current && e.target === e.currentTarget) close();
        }}
        className="menu-panel fixed inset-auto m-0 overflow-y-auto rounded-[6px] border border-rule bg-card p-0 text-ink shadow-float backdrop:bg-ink/15"
      >
        {wish && (
          <p lang="vi" className={`${TOP_LINE} text-[1.0625rem] italic text-ink-2`}>
            {wish}
          </p>
        )}
        {quote && topLine && (
          <div className={TOP_LINE}>
            <p lang={quote.lang} className="text-[0.9375rem] italic text-ink-2">
              {quote.text}
            </p>
            <p className="font-mono text-[0.6875rem] text-muted">
              {quote.source && `${JOURNAL.source(quote.source)} · `}
              <Link href={topLine.href} onClick={go} className={TOP_LINK}>
                {JOURNAL.from(topLine.day)}&nbsp;<span aria-hidden="true">→</span>
              </Link>
            </p>
          </div>
        )}
        <div ref={listViewRef} hidden={view !== "list"}>
          <label htmlFor={`${uid}-q`} className="sr-only">
            {T.search}
          </label>
          <input
            ref={searchRef}
            id={`${uid}-q`}
            type="search"
            placeholder={T.search}
            autoComplete="off"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            // Enter in the search box follows the first match. preventDefault stops the
            // key's keypress, which would otherwise land on whatever focus returns to as
            // the dialog closes (e.g. the trigger, re-opening the menu).
            onKeyDown={(e) => {
              if (e.key !== "Enter") return;
              e.preventDefault();
              listRef.current?.querySelector<HTMLElement>("a, button")?.click();
            }}
            className="w-full border-b border-rule bg-transparent px-5 py-4 text-[1.0625rem] text-ink placeholder:text-muted"
          />
          <div ref={listRef} className="p-2">
            {(pages.length > 0 || resumePage) && (
              <>
                <p id={`${uid}-g`} className={GROUP}>{T.pages}</p>
                <ul aria-labelledby={`${uid}-g`}>
                  {pages.map((p) => (
                    <li key={p.href}>
                      <Link href={p.href} onClick={go} className={ITEM}>
                        {p.label}
                      </Link>
                    </li>
                  ))}
                  {resumePage && (
                    <li>
                      <a href={RESUME_HREF} target="_blank" rel="noopener noreferrer" onClick={go} className={ITEM}>
                        {RESUME_LABEL}&nbsp;<span aria-hidden="true">↗</span>
                        <NewTabHint />
                      </a>
                    </li>
                  )}
                </ul>
              </>
            )}
            {projects.length > 0 && (
              <>
                <p id={`${uid}-p`} className={GROUP}>{T.projects}</p>
                <ul aria-labelledby={`${uid}-p`}>
                  {projects.map((p) => (
                    <li key={p.slug}>
                      <Link href={`/projects/${p.slug}`} onClick={go} className={ITEM}>
                        {p.title}
                      </Link>
                    </li>
                  ))}
                </ul>
              </>
            )}
            {posts.length > 0 && (
              <>
                <p id={`${uid}-j`} className={GROUP}>{T.journal}</p>
                <ul aria-labelledby={`${uid}-j`}>
                  {posts.map((p) => (
                    <li key={p.slug}>
                      <Link href={`/journal/${p.slug}`} onClick={go} className={ITEM}>
                        {p.title}
                      </Link>
                    </li>
                  ))}
                </ul>
              </>
            )}
            {anyAction && (
              <>
                <p id={`${uid}-a`} className={GROUP}>{T.actions}</p>
                <ul aria-labelledby={`${uid}-a`}>
                  {actions.copy && (
                    <li>
                      <button type="button" onClick={copyEmail} className={ITEM}>
                        {T.copyEmail}
                      </button>
                    </li>
                  )}
                  {actions.resume && (
                    <li>
                      <a href={RESUME_HREF} target="_blank" rel="noopener noreferrer" onClick={go} className={ITEM}>
                        {T.resume}&nbsp;<span aria-hidden="true">↗</span>
                        <NewTabHint />
                      </a>
                    </li>
                  )}
                  {actions.message && (
                    <li>
                      <button ref={messageItemRef} type="button" onClick={showForm} className={ITEM}>
                        {T.message}
                      </button>
                    </li>
                  )}
                </ul>
              </>
            )}
            {!pages.length && !resumePage && !projects.length && !posts.length && !anyAction && <p className="px-3 py-2 font-mono text-xs text-muted">{T.noMatches}</p>}
          </div>
        </div>

        <form
          ref={formRef}
          hidden={view !== "message"}
          noValidate
          onSubmit={send}
          onInput={(e) => {
            const name = (e.target as HTMLInputElement).name;
            setErrors((errs) => errs.filter((n) => n !== name));
            // Starting a new message clears the last "Sent" confirmation.
            setStatus((s) => (s === T.status.sent ? "" : s));
          }}
          className="flex flex-col gap-3 p-5"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-medium">{T.message}</h2>
            <button
              type="button"
              onClick={showList}
              className="inline-flex min-h-11 items-center font-mono text-[0.8125rem] text-ink-2 hover:text-ink"
            >
              <span aria-hidden="true">←&nbsp;</span>{T.back}
            </button>
          </div>
          {FIELDS.map((f) => {
            const id = `${uid}-${f.name}`;
            const invalid = errors.includes(f.name);
            const shared = {
              id,
              name: f.name,
              required: true,
              autoComplete: f.autoComplete,
              maxLength: f.maxLength,
              "aria-invalid": invalid || undefined,
              "aria-describedby": invalid ? `${id}-err` : undefined,
              className: INPUT,
            };
            return (
              <div key={f.name}>
                <label htmlFor={id} className="font-mono text-xs text-ink-2">
                  {T.fields[f.name].label}
                </label>
                {f.type ? <input type={f.type} {...shared} /> : <textarea rows={4} {...shared} />}
                {invalid && (
                  <p id={`${id}-err`} className="mt-1 font-mono text-xs text-ink">
                    {T.fields[f.name].error}
                  </p>
                )}
              </div>
            );
          })}
          {/* Honeypot (Formspree drops submissions that fill _gotcha). display:none keeps
              it away from people, the tab order and screen readers; bots still see it. */}
          <input type="text" name="_gotcha" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
          {/* aria-disabled, not disabled: a disabled button drops keyboard focus to
              <body> mid-send. send() ignores clicks while `sending`. */}
          <button
            type="submit"
            aria-disabled={sending}
            className="inline-flex min-h-11 items-center justify-center self-start rounded-[6px] bg-ink px-5 font-mono text-[0.8125rem] text-card aria-disabled:opacity-60"
          >
            {T.send}
          </button>
        </form>

        {/* Starts empty; copy and send results are announced here. */}
        <p role="status" className="px-5 pb-3 font-mono text-xs text-ink-2 empty:pb-0">
          {status}
        </p>
        <p className="menu-tip border-t border-rule px-5 py-3 font-mono text-[0.6875rem] text-muted">
          {T.tip}
        </p>
      </dialog>
    </>
  );
}
