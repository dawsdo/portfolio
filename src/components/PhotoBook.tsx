"use client";

import Image from "next/image";
import { useLayoutEffect, useRef, useState } from "react";
import { BOOK_PAGES } from "@/data/book";
import { DURATION, EASE_PAGE, cssEase } from "@/lib/motion";

const N = BOOK_PAGES.length;
const wrap = (i: number) => (i + N) % N;
const pad = (n: number) => String(n).padStart(2, "0");
const SWIPE_PX = 40;

const PAGE = "absolute inset-0 rounded-[6px] border border-rule bg-card";

function Photo({ index, hidden = false }: { index: number; hidden?: boolean }) {
  const page = BOOK_PAGES[index];
  return (
    <Image
      src={page.src}
      alt={hidden ? "" : page.alt}
      fill
      sizes="(max-width: 768px) calc(100vw - 64px), 400px"
      className="book-photo object-contain p-4"
    />
  );
}

const prefersReducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

type Turn = { dir: 1 | -1; fade: boolean; id: number };

// The top page (the "leaf") turns around its left edge. Going forward it shows the
// current photo and rotates 0 → -180deg to reveal the next one underneath; going back
// it shows the previous photo and rotates -180deg → 0 over the current one. Its back
// face is plain paper. Reduced motion is gentler, not frozen: the leaf crossfades
// (opacity only, same duration) instead of rotating. A request made mid-turn is queued
// (one pending turn, the latest wins) and runs as soon as the current turn ends.
export default function PhotoBook() {
  const [index, setIndex] = useState(0);
  const [turning, setTurning] = useState<Turn | null>(null);
  const [colored, setColored] = useState(false);
  const leafRef = useRef<HTMLDivElement>(null);
  const pointerX = useRef<number | null>(null);
  const pending = useRef<1 | -1 | null>(null);
  const turnId = useRef(0);

  const turn = (dir: 1 | -1) => {
    setColored(true);
    if (!leafRef.current?.animate) {
      setIndex((i) => wrap(i + dir)); // no Web Animations: swap
      return;
    }
    if (turning) {
      pending.current = dir;
      return;
    }
    setTurning({ dir, fade: prefersReducedMotion(), id: ++turnId.current });
  };

  // Layout effect: the animation must start (and later be cancelled) before paint,
  // or the leaf flashes at the wrong angle for a frame.
  useLayoutEffect(() => {
    const leaf = leafRef.current;
    if (!turning || !leaf) return;
    const { dir, fade } = turning;
    const [from, to] = fade
      ? [{ opacity: 1 }, { opacity: 0 }]
      : [{ transform: "rotateY(0deg)" }, { transform: "rotateY(-180deg)" }];
    const anim = leaf.animate(dir === 1 ? [from, to] : [to, from], {
      duration: DURATION.pageTurn * 1000,
      easing: cssEase(EASE_PAGE),
      fill: "forwards",
    });
    anim.finished
      .then(() => {
        setIndex((i) => wrap(i + dir));
        const next = pending.current;
        pending.current = null;
        setTurning(
          next ? { dir: next, fade: prefersReducedMotion(), id: ++turnId.current } : null,
        );
      })
      .catch(() => {}); // cancelled on unmount
    return () => anim.cancel();
  }, [turning]);

  const back = turning?.dir === -1;
  const leafIndex = back ? wrap(index - 1) : index;
  const underIndex = back ? index : wrap(index + 1);

  return (
    <div className="book" data-colored={colored}>
      <div
        className="relative h-[480px] cursor-pointer select-none [perspective:1800px]"
        style={{ touchAction: "pan-y" }}
        onPointerDown={(e) => {
          pointerX.current = e.clientX;
        }}
        onPointerUp={(e) => {
          if (pointerX.current === null) return;
          const dx = e.clientX - pointerX.current;
          pointerX.current = null;
          if (Math.abs(dx) > SWIPE_PX) turn(dx < 0 ? 1 : -1);
          else turn(1); // a plain click turns forward
        }}
      >
        {/* second page peeking out behind */}
        <div aria-hidden="true" className={`${PAGE} translate-x-2 translate-y-2 bg-card-2`} />
        <div aria-hidden="true" className={PAGE}>
          <Photo index={underIndex} hidden />
        </div>
        <div
          ref={leafRef}
          className={`absolute inset-0 origin-left [transform-style:preserve-3d] ${
            turning && !turning.fade ? "shadow-page" : ""
          }`}
        >
          <div className={`${PAGE} [backface-visibility:hidden]`}>
            <Photo index={leafIndex} hidden={turning !== null} />
          </div>
          <div
            aria-hidden="true"
            className={`${PAGE} [backface-visibility:hidden] [transform:rotateY(180deg)]`}
          />
        </div>
      </div>

      <div className="mt-5 flex items-center gap-4">
        <button
          type="button"
          aria-label="Previous photo"
          onClick={() => turn(-1)}
          className="flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full border border-rule bg-card text-ink hover:bg-card-2"
        >
          <span aria-hidden="true">←</span>
        </button>
        <p aria-live="polite" className="flex-1 text-center font-mono text-xs leading-[1.5] text-muted">
          {pad(index + 1)} / {pad(N)} · {BOOK_PAGES[index].caption}
        </p>
        <button
          type="button"
          aria-label="Next photo"
          onClick={() => turn(1)}
          className="flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full border border-rule bg-card text-ink hover:bg-card-2"
        >
          <span aria-hidden="true">→</span>
        </button>
      </div>
    </div>
  );
}
