"use client";

import Image from "next/image";
import { useEffect, useEffectEvent, useRef, useState, type CSSProperties, type MouseEvent, type PointerEvent } from "react";
import { BITE_COOLDOWN, BREATHE_RANGE } from "@/lib/motion";
import { LIONS_GROUP_LABEL } from "@/data/profile";

// Yellow, red, black: widths 33% / 40% / 33%, red in front overlapping by 3% each side.
// Only the red lion has an open-mouth painting; yellow and black bite with the closed one.
const LIONS = [
  { color: "yellow", src: "/lions/yellow.webp", width: 874, height: 1100, className: "w-[33%]" },
  { color: "red", src: "/lions/red.webp", open: "/lions/red-open.webp", width: 849, height: 1100, className: "relative z-10 mx-[-3%] w-[40%]" },
  { color: "black", src: "/lions/black.webp", width: 895, height: 1100, className: "w-[33%]" },
] as const;

// Breathe periods spread across BREATHE_RANGE, with negative delays so the three lions
// are out of phase from the first frame (no visible "start" on load).
const [MIN, MAX] = BREATHE_RANGE;
const breathe = (i: number) => {
  const period = MIN + ((MAX - MIN) * i) / (LIONS.length - 1);
  return { "--breathe": `${period}s`, animationDelay: `${-period * (i / LIONS.length)}s` } as CSSProperties;
};

const HOVER = "(hover: hover) and (pointer: fine)";
const TOUCH = "(hover: none), (pointer: coarse)"; // same query as the caption CSS
const REDUCE = "(prefers-reduced-motion: reduce)";
const GREETING_GAP = 250; // ms between the three greeting bites
const GAZE_TILT = 5; // max scroll-gaze rotateX, in degrees

/**
 * Hook for Intro A (DESIGN.md "Motion rules"): resolves when the intro has finished.
 * No intro yet, so it resolves at once; the intro will replace this.
 */
const waitForIntro = (): Promise<void> => Promise.resolve();

/** Resolves when the browser is idle (Safari has no requestIdleCallback). */
const waitForIdle = () =>
  new Promise<void>((resolve) =>
    "requestIdleCallback" in window ? requestIdleCallback(() => resolve()) : setTimeout(resolve, 200),
  );
const clamp = (v: number, max: number) => Math.max(-max, Math.min(max, v));

/**
 * DESIGN.md "Three lions". Idle breathe is pure CSS. Watching: pointer moves only store
 * the position; one requestAnimationFrame writes each head's transform, and a CSS
 * transition eases it (so it retargets smoothly when the pointer moves mid-turn).
 * Bite: a CSS keyframe animation started by a data attribute. Watching and the
 * hover bite need a real hover pointer; tap, click, Enter and Space bite straight ahead.
 */
export default function Lions() {
  const [awake, setAwake] = useState<boolean[]>(() => LIONS.map(() => false));
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  const heads = useRef<(HTMLDivElement | null)[]>([]);
  const bites = useRef<(HTMLDivElement | null)[]>([]);
  const lastBite = useRef<number[]>(LIONS.map(() => -Infinity));
  const pointer = useRef<{ x: number; y: number } | null>(null);
  const frame = useRef(0);
  const row = useRef<HTMLDivElement>(null);
  const gazing = useRef(false);

  const canWatch = () => matchMedia(HOVER).matches && !matchMedia(REDUCE).matches;

  // `now` is the triggering event's timeStamp (same clock as performance.now()).
  const bite = (i: number, now: number, target?: { x: number; y: number }) => {
    if (now - lastBite.current[i] < BITE_COOLDOWN * 1000) return;
    lastBite.current[i] = now;
    setAwake((a) => (a[i] ? a : a.map((v, j) => v || j === i)));
    const el = bites.current[i];
    const box = buttons.current[i]?.getBoundingClientRect();
    if (!el || !box || matchMedia(REDUCE).matches) return; // reduced motion: color only
    // Lunge offset toward the pointer, capped so the head stays near its slot.
    const lx = target ? clamp(target.x - (box.left + box.width / 2), box.width * 0.12) : 0;
    const ly = target ? clamp(target.y - (box.top + box.height / 2), box.height * 0.08) : 0;
    el.style.setProperty("--lx", `${lx}px`);
    el.style.setProperty("--ly", `${ly}px`);
    el.dataset.biting = "";
  };

  const turnHeads = () => {
    frame.current = 0;
    const p = pointer.current;
    // Touch scroll gaze: every head tilts with the row's position in the viewport
    // (row below centre → look up, above → look down).
    const box = gazing.current ? row.current?.getBoundingClientRect() : undefined;
    if (!p && box) {
      const t = clamp((box.top + box.height / 2 - innerHeight / 2) / (innerHeight / 2), 1);
      heads.current.forEach((head) => {
        if (head) head.style.transform = `perspective(900px) rotateX(${t * GAZE_TILT}deg)`;
      });
      return;
    }
    heads.current.forEach((head, i) => {
      const box = buttons.current[i]?.getBoundingClientRect();
      if (!head || !box) return;
      if (!p) {
        head.style.transform = "";
        return;
      }
      // -1…1 from this head's centre, scaled by the head's own size.
      const dx = clamp((p.x - (box.left + box.width / 2)) / box.width, 1);
      const dy = clamp((p.y - (box.top + box.height / 2)) / box.height, 1);
      head.style.transform = `perspective(900px) rotateY(${dx * 14}deg) rotateX(${-dy * 10}deg) translate(${dx * 6}px, ${dy * 4}px)`;
    });
  };
  const schedule = () => {
    if (!frame.current) frame.current = requestAnimationFrame(turnHeads);
  };

  const onRowMove = (e: PointerEvent) => {
    if (e.pointerType !== "mouse" || !canWatch()) return;
    pointer.current = { x: e.clientX, y: e.clientY };
    schedule();
  };
  const onRowLeave = () => {
    pointer.current = null;
    schedule();
  };
  const onLionEnter = (i: number) => (e: PointerEvent) => {
    if (e.pointerType === "mouse" && canWatch()) bite(i, e.timeStamp, { x: e.clientX, y: e.clientY });
  };
  // Tap, click, Enter, Space. Keyboard clicks have detail 0 and no position; taps
  // also lunge straight ahead. A hover-pointer click aims at the pointer.
  const onLionClick = (i: number) => (e: MouseEvent) => {
    bite(i, e.timeStamp, e.detail > 0 && matchMedia(HOVER).matches ? { x: e.clientX, y: e.clientY } : undefined);
  };

  // While the row is off-screen: pause the idle breathe (no work nobody can see) and, on
  // touch, stop the scroll gaze. The attribute only exists once JS runs, so without JS
  // the lions simply breathe. The scroll listener exists only while the row is visible.
  const requestTurn = useEffectEvent(() => schedule());
  useEffect(() => {
    const el = row.current;
    if (!el) return;
    const gaze = matchMedia(TOUCH).matches && !matchMedia(REDUCE).matches;
    const onScroll = () => requestTurn();
    const io = new IntersectionObserver(([entry]) => {
      el.toggleAttribute("data-offscreen", !entry.isIntersecting);
      if (!gaze || entry.isIntersecting === gazing.current) return;
      gazing.current = entry.isIntersecting;
      if (gazing.current) {
        window.addEventListener("scroll", onScroll, { passive: true });
        requestTurn();
      } else window.removeEventListener("scroll", onScroll);
    });
    io.observe(el);
    return () => {
      io.disconnect();
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  // Touch greeting: the first time the row is ≥60% in view, the lions bite in turn
  // (yellow, red, black) and wake. Once per page load. If the row is already in view on
  // load, wait for idle and for Intro A. Goes through bite(), so the cooldown stops a
  // tap mid-greeting from double-biting, and reduced motion just fades the colors on.
  const greetLion = useEffectEvent((i: number, now: number) => bite(i, now));
  useEffect(() => {
    const el = row.current;
    if (!el || !matchMedia(TOUCH).matches) return;
    const timers: ReturnType<typeof setTimeout>[] = [];
    let cancelled = false;
    let first = true;
    const io = new IntersectionObserver(
      ([entry]) => {
        const onLoad = first;
        first = false;
        if (entry.intersectionRatio < 0.6) return;
        io.disconnect();
        const ready = onLoad ? Promise.all([waitForIdle(), waitForIntro()]) : Promise.resolve();
        ready.then(() => {
          if (cancelled) return;
          LIONS.forEach((_, i) => timers.push(setTimeout(() => greetLion(i, performance.now()), i * GREETING_GAP)));
        });
      },
      { threshold: 0.6 },
    );
    io.observe(el);
    return () => {
      cancelled = true;
      io.disconnect();
      timers.forEach(clearTimeout);
    };
  }, []);

  return (
    <div
      ref={row}
      role="group"
      aria-label={LIONS_GROUP_LABEL}
      onPointerMove={onRowMove}
      onPointerLeave={onRowLeave}
      className="mx-auto mt-16 flex max-w-[720px] items-end justify-center"
    >
      {LIONS.map((lion, i) => (
        <button
          key={lion.color}
          ref={(el) => {
            buttons.current[i] = el;
          }}
          type="button"
          aria-label={`Wake the ${lion.color} lion`}
          data-awake={awake[i]}
          onPointerEnter={onLionEnter(i)}
          onClick={onLionClick(i)}
          className={`lion block cursor-pointer rounded-[6px] ${lion.className}`}
        >
          <div
            ref={(el) => {
              heads.current[i] = el;
            }}
            className="lion-watch"
          >
            <div
              ref={(el) => {
                bites.current[i] = el;
              }}
              className="lion-bite"
              onAnimationEnd={(e) => {
                if (e.animationName === "lion-bite") delete e.currentTarget.dataset.biting;
              }}
            >
              <div className="lion-breathe relative" style={breathe(i)}>
                <Image
                  src={lion.src}
                  width={lion.width}
                  height={lion.height}
                  alt=""
                  sizes={lion.color === "red" ? "(max-width: 784px) 40vw, 288px" : "(max-width: 784px) 33vw, 238px"}
                  loading={lion.color === "red" ? "eager" : "lazy"}
                  className={`lion-img h-auto w-full ${"open" in lion ? "lion-shut" : ""}`}
                />
                {"open" in lion && (
                  // Loaded eagerly (invisible until a bite) so the first swap never flickers.
                  <Image
                    src={lion.open}
                    width={lion.width}
                    height={lion.height}
                    alt=""
                    sizes="(max-width: 784px) 40vw, 288px"
                    loading="eager"
                    className="lion-img lion-open absolute inset-0 h-auto w-full"
                  />
                )}
              </div>
            </div>
          </div>
        </button>
      ))}
    </div>
  );
}
