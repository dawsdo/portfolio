// The site's only motion constants (DESIGN.md "Components" + "Motion rules").
// Easings are cubic-bezier tuples for framer-motion; use cssEase() for CSS strings.
// Every animation must still be skipped under prefers-reduced-motion.

import type { CSSProperties } from "react";

/** Default ease-out: letter lift, lion head-turn, fades. */
export const EASE_OUT = [0.2, 0.8, 0.2, 1] as const;
/** Photo-book page turn. */
export const EASE_PAGE = [0.45, 0.05, 0.3, 1] as const;

export const cssEase = (ease: readonly number[]) => `cubic-bezier(${ease.join(", ")})`;

/** Durations in seconds (framer-motion's unit). */
export const DURATION = {
  letterLift: 0.3,
  lionWatch: 0.55,
  lionBite: 1.25,
  previewSwap: 0.45,
  calloutLift: 0.5,
  pageTurn: 0.75,
  decode: 0.65,
  /** Case-study nav preview card: fade in, then a slightly quicker fade out. */
  popupIn: 0.2,
  popupOut: 0.15,
} as const;

/**
 * The same curves and durations as CSS custom properties, set once on <html> in
 * layout.tsx so CSS and Tailwind (`ease-(--motion-ease)`) never copy a value.
 */
export const motionCssVars = {
  "--motion-ease": cssEase(EASE_OUT),
  "--motion-lift": `${DURATION.letterLift}s`,
  "--motion-swap": `${DURATION.previewSwap}s`,
  "--motion-callout": `${DURATION.calloutLift}s`,
  "--motion-popup-in": `${DURATION.popupIn}s`,
  "--motion-popup-out": `${DURATION.popupOut}s`,
  "--motion-watch": `${DURATION.lionWatch}s`,
  "--motion-bite": `${DURATION.lionBite}s`,
} as CSSProperties;

/** Per-lion cooldown between bites, in seconds. */
export const BITE_COOLDOWN = 1.5;
/** Idle "breathe" period range per lion, in seconds (staggered). */
export const BREATHE_RANGE = [4.2, 5.1] as const;
/** Intro length range, in seconds. */
export const INTRO_RANGE = [1.4, 1.8] as const;
