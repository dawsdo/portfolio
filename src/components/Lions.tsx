"use client";

import Image from "next/image";
import { useEffect, useId, useRef, useState, type CSSProperties, type MouseEvent, type PointerEvent } from "react";
import { BITE_COOLDOWN, BREATHE_RANGE, DRUM_ACCENTS, DRUM_BEAT, DRUM_FINALE, LION_NAME_HOLD } from "@/lib/motion";
import { nudgeMenu, visibleMenuTrigger } from "@/lib/menu";
import { DRUM_LABEL, LION_NAMES, LIONS_GROUP_LABEL, lionLabel } from "@/data/profile";

// Yellow, red, black: widths 33% / 40% / 33%, red in front overlapping by 3% each side.
// Only the red lion has an open-mouth painting; yellow and black bite with the closed one.
const LIONS = [
  { color: "yellow", src: "/lions/yellow.webp", width: 874, height: 1100, className: "w-[33%]" },
  { color: "red", src: "/lions/red.webp", open: "/lions/red-open.webp", width: 849, height: 1100, className: "z-10 mx-[-3%] w-[40%]" },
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
const REDUCE = "(prefers-reduced-motion: reduce)";

const clamp = (v: number, max: number) => Math.max(-max, Math.min(max, v));

/**
 * DESIGN.md "Three lions". Idle breathe is pure CSS. Watching: pointer moves only store
 * the position; one requestAnimationFrame writes each head's transform, and a CSS
 * transition eases it (so it retargets smoothly when the pointer moves mid-turn).
 * Bite: a CSS keyframe animation started by a data attribute. Watching and the
 * hover bite need a real hover pointer; tap, click, Enter and Space bite straight ahead.
 * Drum (DESIGN.md "The drum"): data-playing on the stage starts the CSS beat bars
 * (sticks, squash, lion bobs on their own .lion-beat layer); the finale reuses the
 * watching code, aimed at the visible menu trigger (hanging envelope or header "Menu"
 * button) instead of the pointer; the accents nudge the envelope (lib/menu.ts).
 */
export default function Lions() {
  const [awake, setAwake] = useState<boolean[]>(() => LIONS.map(() => false));
  const [played, setPlayed] = useState(false);
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  const heads = useRef<(HTMLDivElement | null)[]>([]);
  const bites = useRef<(HTMLDivElement | null)[]>([]);
  const lastBite = useRef<number[]>(LIONS.map(() => -Infinity));
  const pointer = useRef<{ x: number; y: number } | null>(null);
  const finale = useRef<{ x: number; y: number } | null>(null); // wins over the pointer
  const frame = useRef(0);
  const row = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const drumTimers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const nameTimers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const uid = useId();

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
    const p = finale.current ?? pointer.current;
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
  // Without hover (touch) a tap also shows the lion's name for LION_NAME_HOLD, even
  // under reduced motion (bite() then only fades the color on). Each tap restarts it.
  const onLionClick = (i: number) => (e: MouseEvent) => {
    const hover = matchMedia(HOVER).matches;
    bite(i, e.timeStamp, e.detail > 0 && hover ? { x: e.clientX, y: e.clientY } : undefined);
    const el = buttons.current[i];
    if (hover || !el) return;
    el.dataset.named = "";
    clearTimeout(nameTimers.current[i]);
    nameTimers.current[i] = setTimeout(() => delete el.dataset.named, LION_NAME_HOLD * 1000);
  };

  // Pause the idle breathe while the row is off-screen (no work nobody can see). The
  // attribute only exists once JS runs, so without JS the lions simply breathe.
  useEffect(() => {
    const el = row.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => {
      el.toggleAttribute("data-offscreen", !entry.isIntersecting);
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Leaving the page mid-performance or mid-name: stop every pending timer and frame.
  useEffect(() => {
    const drum = drumTimers.current;
    const names = nameTimers.current;
    return () => {
      drum.forEach(clearTimeout);
      names.forEach(clearTimeout);
      cancelAnimationFrame(frame.current);
    };
  }, []);

  // One performance. Pressing again mid-way restarts it: drop data-playing, force a
  // style recalc so the CSS animations forget their progress, then set it again.
  // Reduced motion: color only. The lions stay awake afterwards, like after a bite.
  const beatDrum = () => {
    setAwake(LIONS.map(() => true));
    setPlayed(true);
    const el = stage.current;
    if (!el || matchMedia(REDUCE).matches) return;
    drumTimers.current.forEach(clearTimeout);
    drumTimers.current.length = 0;
    const end = () => {
      delete el.dataset.playing;
      finale.current = null;
      schedule();
    };
    end();
    el.getBoundingClientRect(); // restarts the beat from the first hit
    el.dataset.playing = "";
    const beat = DRUM_BEAT * 1000;
    drumTimers.current.push(
      ...DRUM_ACCENTS.map((b) => setTimeout(nudgeMenu, b * beat)),
      setTimeout(() => {
        const box = visibleMenuTrigger()?.getBoundingClientRect();
        if (box) finale.current = { x: box.left + box.width / 2, y: box.top + box.height / 2 };
        schedule();
      }, DRUM_FINALE.start * beat),
      setTimeout(end, DRUM_FINALE.end * beat),
    );
  };

  return (
    <div ref={stage}>
      {/* pb-14 reserves the name labels' space, so showing one never shifts layout. */}
      <div
        ref={row}
        role="group"
        aria-label={LIONS_GROUP_LABEL}
        onPointerMove={onRowMove}
        onPointerLeave={onRowLeave}
        className="mx-auto mt-16 flex max-w-[720px] items-end justify-center pb-14"
      >
        {LIONS.map((lion, i) => {
          const name = LION_NAMES[lion.color];
          return (
            <button
              key={lion.color}
              ref={(el) => {
                buttons.current[i] = el;
              }}
              type="button"
              aria-label={lionLabel(lion.color)}
              aria-describedby={"line" in name ? `${uid}-${lion.color}` : undefined}
              data-awake={awake[i]}
              onPointerEnter={onLionEnter(i)}
              onClick={onLionClick(i)}
              className={`lion relative block cursor-pointer rounded-[6px] ${lion.className}`}
            >
              <div
                ref={(el) => {
                  heads.current[i] = el;
                }}
                className="lion-watch"
              >
                <div className="lion-beat" style={{ "--i": i } as CSSProperties}>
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
                        // Red is the home page's LCP element at every width (Next 16:
                        // fetchPriority, not the deprecated `priority`).
                        fetchPriority={lion.color === "red" ? "high" : undefined}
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
              </div>
              {/* The name is already in aria-label; only red's extra line is described. */}
              <span className="lion-name absolute inset-x-0 top-full mt-3 text-center font-mono leading-[1.4]">
                <span className="block text-[0.75rem] text-ink">{name.name}</span>
                {"line" in name && (
                  <span id={`${uid}-${lion.color}`} className="block text-[0.6875rem] text-muted">
                    {name.line}
                  </span>
                )}
              </span>
            </button>
          );
        })}
      </div>

      {/* Two sticks: the right one is the left one mirrored about the drum's centre. */}
      <button
        type="button"
        aria-label={DRUM_LABEL}
        data-played={played}
        onClick={beatDrum}
        className="drum relative mx-auto block h-[140px] w-[140px] cursor-pointer rounded-[6px]"
      >
        <Image
          src="/performance/drum.webp"
          width={586}
          height={700}
          alt=""
          sizes="88px"
          className="drum-body absolute inset-x-0 bottom-0 mx-auto h-auto w-[88px]"
        />
        {[false, true].map((mirrored) => (
          <span key={String(mirrored)} className={`absolute inset-0 ${mirrored ? "-scale-x-100" : ""}`}>
            <Image
              src="/performance/drumstick.webp"
              width={69}
              height={420}
              alt=""
              sizes="10px"
              className="drum-stick absolute left-[7px] top-[-54px] h-[58px] w-auto"
            />
          </span>
        ))}
      </button>
    </div>
  );
}
