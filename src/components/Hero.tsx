import { LIONS_CAPTION, NAME, STATUS, TAGLINE } from "@/data/profile";
import Lions from "@/components/Lions";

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

      <Lions />
      {/* CSS picks the caption (works without JS, no hydration mismatch). */}
      <p className="mt-4 text-center font-mono text-[0.6875rem] text-muted">
        <span className="caption-pointer">{LIONS_CAPTION.pointer}</span>
        <span className="caption-touch">{LIONS_CAPTION.touch}</span>
      </p>
    </section>
  );
}
