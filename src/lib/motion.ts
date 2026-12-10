// The site's only motion constants (DESIGN.md "Components" + "Motion rules").
// Easings are cubic-bezier tuples for framer-motion; use cssEase() for CSS strings.
// Every animation must still be skipped under prefers-reduced-motion.

import type { CSSProperties } from "react";

/** Default ease-out: letter lift, lion head-turn, fades. */
export const EASE_OUT = [0.2, 0.8, 0.2, 1] as const;
/** Photo-book page turn. */
export const EASE_PAGE = [0.45, 0.05, 0.3, 1] as const;

/**
 * The drum performance's one tempo, in seconds per beat (DESIGN.md "The drum"). The
 * sticks, squash and lion bobs are one CSS keyframe bar (soft, soft, ACCENT) of 3
 * beats played twice; the finale head turn then holds 3 beats: 9 × 0.29s ≈ 2.6s.
 */
export const DRUM_BEAT = 0.29;
/** When the finale head turn starts and ends, in beats. */
export const DRUM_FINALE = { start: 6, end: 9 } as const;
/** The two accent hits, in beats: 75% of each 3-beat bar (the keyframes in globals.css). */
export const DRUM_ACCENTS = [2.25, 5.25] as const;

/**
 * The hanging menu envelope's damped string swing (DESIGN.md "The menu"): `period` in
 * seconds, `settle` = seconds until a swing has died down (~2% left), `maxDeg` = the
 * largest swing ever allowed. `brush` is deg/s added per px of horizontal mouse
 * movement over an envelope; `nudge` is deg/s per drum accent.
 */
export const ENVELOPE_SWING = { period: 1.2, settle: 3, maxDeg: 9, brush: 0.45, nudge: 18 } as const;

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
  /** Menu panel: fade in, then a slightly quicker fade out. */
  popupIn: 0.2,
  popupOut: 0.15,
  /** A folded Journal month's chevron turning. */
  chevron: 0.25,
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
  "--motion-chevron": `${DURATION.chevron}s`,
  "--motion-watch": `${DURATION.lionWatch}s`,
  "--motion-bite": `${DURATION.lionBite}s`,
  "--drum-beat": `${DRUM_BEAT}s`,
} as CSSProperties;

/** How long a tapped lion's name stays shown on touch screens, in seconds. */
export const LION_NAME_HOLD = 2;
/** Per-lion cooldown between bites, in seconds. */
export const BITE_COOLDOWN = 1.5;
/** Idle "breathe" period range per lion, in seconds (staggered). */
export const BREATHE_RANGE = [4.2, 5.1] as const;
/** Intro length range, in seconds. */
export const INTRO_RANGE = [1.4, 1.8] as const;
