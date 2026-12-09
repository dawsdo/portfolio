// Glue between the menu (Menu.tsx, mounted once in layout.tsx) and the things outside
// it that reach it: the header "Menu" button (Nav.tsx) and the drum (Lions.tsx).
// Window events keep those components independent of where the menu is mounted.

const OPEN = "menu:open";
const NUDGE = "menu:nudge";

/**
 * The menu trigger that's showing: the hanging envelope or the header "Menu" button,
 * both marked data-menu-trigger. CSS hides the other one, so it has zero size.
 */
export const visibleMenuTrigger = () =>
  [...document.querySelectorAll<HTMLElement>("[data-menu-trigger]")].find((el) => {
    const box = el.getBoundingClientRect();
    return box.width > 0 && box.height > 0;
  });

/** Opens the menu; `fromKeyboard` picks where focus lands (DESIGN.md "The menu"). */
export const openMenu = (fromKeyboard: boolean) =>
  window.dispatchEvent(new CustomEvent(OPEN, { detail: fromKeyboard }));

export function onOpenMenu(listener: (fromKeyboard: boolean) => void) {
  const handler = (e: Event) => listener(e instanceof CustomEvent && e.detail === true);
  window.addEventListener(OPEN, handler);
  return () => window.removeEventListener(OPEN, handler);
}

/** A drum accent: the hanging envelope(s) swing a little. */
export const nudgeMenu = () => window.dispatchEvent(new Event(NUDGE));

export function onNudgeMenu(listener: () => void) {
  window.addEventListener(NUDGE, listener);
  return () => window.removeEventListener(NUDGE, listener);
}
