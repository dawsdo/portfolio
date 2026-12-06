import Image from "next/image";
import { LIONS_CAPTION, LIONS_GROUP_LABEL, NAME, STATUS, TAGLINE } from "@/data/profile";

// Yellow, red, black: widths 33% / 40% / 33%, red in front overlapping by 3% each side.
// Interactions (watching, bite) come later; for now color appears on hover/focus (CSS).
const LIONS = [
  { color: "yellow", src: "/lions/yellow.webp", width: 874, height: 1100, className: "w-[33%]" },
  { color: "red", src: "/lions/red.webp", width: 849, height: 1100, className: "relative z-10 mx-[-3%] w-[40%]" },
  { color: "black", src: "/lions/black.webp", width: 895, height: 1100, className: "w-[33%]" },
] as const;

export default function Hero() {
  return (
    <section className="mx-auto max-w-[880px] px-8 pt-32 pb-[88px]">
      <h1
        aria-label={NAME}
        className="text-[clamp(3.5rem,11vw,5.5rem)] font-medium leading-none tracking-[-0.02em] text-ink"
      >
        {[...NAME].map((ch, i) =>
          ch === " " ? (
            <span key={i} aria-hidden="true">
              {" "}
            </span>
          ) : (
            <span key={i} aria-hidden="true" className="letter-lift">
              {ch}
            </span>
          ),
        )}
      </h1>

      <p className="mt-6 text-[1.4375rem] leading-[1.4] text-ink-2">{TAGLINE}</p>

      <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-1 font-mono text-[0.8125rem] text-ink-2">
        {STATUS.map((item, i) => (
          <li key={item}>
            {i === 0 && <span aria-hidden="true">● </span>}
            {item}
          </li>
        ))}
      </ul>

      <div
        role="group"
        aria-label={LIONS_GROUP_LABEL}
        className="mx-auto mt-16 flex max-w-[720px] items-end justify-center"
      >
        {LIONS.map((lion) => (
          <button
            key={lion.color}
            type="button"
            aria-label={`Wake the ${lion.color} lion`}
            className={`lion block cursor-pointer rounded-[6px] ${lion.className}`}
          >
            <Image
              src={lion.src}
              width={lion.width}
              height={lion.height}
              alt=""
              sizes={lion.color === "red" ? "(max-width: 784px) 40vw, 288px" : "(max-width: 784px) 33vw, 238px"}
              loading={lion.color === "red" ? "eager" : "lazy"}
              className="lion-img h-auto w-full"
            />
          </button>
        ))}
      </div>
      <p className="mt-4 text-center font-mono text-[0.6875rem] text-muted">{LIONS_CAPTION}</p>
    </section>
  );
}
