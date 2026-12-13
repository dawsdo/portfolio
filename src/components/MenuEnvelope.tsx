"use client";

import Image from "next/image";
import { useEffect, useRef, useSyncExternalStore, type ReactNode } from "react";
import { MENU as T } from "@/data/profile";
import { ENVELOPE_SWING as SWING } from "@/lib/motion";
import { onNudgeMenu } from "@/lib/menu";

// DESIGN.md "The menu": the desktop trigger is a painted lì xì envelope hanging on a
// string from the top of the viewport, in the right margin. globals.css decides where
// it shows (.menu-hang: fine hover pointer, ≥1100px, JS on); elsewhere the header's
// "Menu" button (Nav.tsx) is the trigger.

const REDUCE = "(prefers-reduced-motion: reduce)";
const OMEGA = (2 * Math.PI) / SWING.period; // natural frequency, rad/s
const DECAY = 4 / SWING.settle; // e^-4 ≈ 2% of the swing left after `settle` seconds

/**
 * One damped pendulum that rotates `el` about its top edge. Angle in degrees, positive
 * = bottom swings right. Semi-implicit Euler on θ'' = -ω²θ - 2·DECAY·θ', one
 * requestAnimationFrame loop only while it moves. A push trims speed (never position)
 * so the swing's amplitude, √(θ² + (θ'/ω)²), stays within maxDeg.
 */
function pendulum(el: HTMLElement) {
  let angle = 0;
  let speed = 0;
  let raf = 0;
  let last = 0;
  const step = (t: number) => {
    const dt = Math.min(Math.max(t - last, 0) / 1000, 1 / 30);
    last = t;
    speed += (-OMEGA * OMEGA * angle - 2 * DECAY * speed) * dt;
    angle += speed * dt;
    const still = Math.abs(angle) < 0.02 && Math.abs(speed) < 0.1;
    if (still) angle = speed = 0;
    el.style.transform = still ? "" : `rotate(${-angle}deg)`; // CSS rotate is clockwise
    raf = still ? 0 : requestAnimationFrame(step);
  };
  return {
    push(dv: number) {
      // Reduced motion: no swinging at all. Hidden (phones, narrow windows): nothing to swing.
      if (!dv || matchMedia(REDUCE).matches || !el.getClientRects().length) return;
      const room = Math.sqrt(Math.max(0, SWING.maxDeg ** 2 - angle ** 2)) * OMEGA;
      speed = Math.max(-room, Math.min(room, speed + dv));
      if (!raf) {
        last = performance.now();
        raf = requestAnimationFrame(step);
      }
    },
    stop: () => cancelAnimationFrame(raf),
  };
}

/** A string from the top of the viewport and what hangs on it. Mouse brushes and drum accents swing it. */
function Swing({ string, nudge, children }: { string: number; nudge: number; children: ReactNode }) {
  const ref = useRef<HTMLSpanElement>(null);
  const swing = useRef<ReturnType<typeof pendulum>>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const p = pendulum(el);
    swing.current = p;
    const off = onNudgeMenu(() => p.push(nudge));
    return () => {
      off();
      p.stop();
    };
  }, [nudge]);
  return (
    <span
      ref={ref}
      onPointerMove={(e) => {
        if (e.pointerType === "mouse") swing.current?.push(e.movementX * SWING.brush);
      }}
      className="menu-swing block"
    >
      <span aria-hidden="true" className="menu-string mx-auto block w-px" style={{ height: string }} />
      {children}
    </span>
  );
}

// The shortcut is platform-specific, so it's only known in the browser: the server
// (and hydration) render "menu" alone, then it's added. No subscription needed.
const noSubscribe = () => () => {};
const shortcut = () => (/Mac|iP(hone|ad|od)/.test(navigator.platform) ? T.shortcut.mac : T.shortcut.other);

export default function MenuEnvelope({ tet, onOpen }: { tet: boolean; onOpen: (fromKeyboard: boolean) => void }) {
  const key = useSyncExternalStore(noSubscribe, shortcut, () => "");
  return (
    <div className="menu-hang fixed top-0 z-40 w-[76px]" data-tet={tet || undefined}>
      {tet && (
        // Tết only: a second envelope hangs lower, beside the menu one. Decoration.
        <div aria-hidden="true" className="absolute right-full top-0 w-9">
          <Swing string={120} nudge={SWING.nudge * 0.8}>
            <Image src="/performance/envelope-loc.webp" width={238} height={600} alt="" sizes="36px" className="h-auto w-9" />
          </Swing>
        </div>
      )}
      <button
        type="button"
        data-menu-trigger
        // detail is 0 when Enter/Space "clicked" the button, 1+ for a mouse click.
        onClick={(e) => onOpen(e.detail === 0)}
        aria-haspopup="dialog"
        aria-keyshortcuts="Meta+K Control+K"
        aria-label={T.button}
        className="menu-envelope group flex w-full cursor-pointer flex-col items-center"
      >
        <Swing string={40} nudge={SWING.nudge}>
          {/* Eager: it's the LCP element on sparse pages (the 404), and as fixed chrome
              it's always above the fold where it shows. Eager images download even
              when hidden, so `sizes` asks for the smallest file (32px) wherever .menu-hang is
              display:none (same media query as globals.css; keep them in step). */}
          <Image
            src="/performance/envelope.webp"
            width={238}
            height={600}
            alt=""
            sizes="(hover: hover) and (pointer: fine) and (min-width: 1100px) 64px, 1px"
            loading="eager"
            className="h-auto w-16"
          />
        </Swing>
        {/* Two centred lines, 6px under the envelope. The shortcut line is reserved
            (1lh) before it's filled in, so adding it after mount shifts nothing. */}
        <span className="mt-1.5 flex flex-col items-center whitespace-nowrap font-mono text-[0.6875rem] leading-[1.4] text-muted group-hover:text-ink">
          <span>{T.trigger}</span>
          <span className="min-h-[1lh]">{key}</span>
        </span>
      </button>
    </div>
  );
}
