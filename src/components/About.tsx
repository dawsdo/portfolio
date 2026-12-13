import Image from "next/image";
import { BIO, GREETING, LION_LINE } from "@/data/profile";
import { SECTION, SectionLabel } from "@/components/ui";
import PhotoBook from "@/components/PhotoBook";

export default function About() {
  return (
    <section id="about" className={SECTION}>
      <SectionLabel>02 · About</SectionLabel>

      <div className="mt-10 grid items-start gap-12 md:grid-cols-2">
        <PhotoBook />

        <div>
          <div className="flex items-center gap-4">
            <Image
              src="/dawson.jpg"
              width={72}
              height={72}
              alt=""
              className="h-[72px] w-[72px] rounded-full object-cover"
            />
            <h3 className="text-2xl font-medium text-ink">{GREETING}</h3>
          </div>

          {BIO.map((paragraph) => (
            <p key={paragraph} className="mt-5 text-[1.0625rem] leading-[1.6] text-ink-2">
              {paragraph}
            </p>
          ))}

          <div className="mt-8 flex items-center gap-4 border-t border-rule pt-6">
            <Image
              src="/lions/red.webp"
              // Rendered size, so next/image emits 1x/2x URLs. With `sizes` its src would
              // equal the hero red lion's, and Next's dev LCP check (keyed by src) could
              // mistake that eager hero for this lazy thumbnail.
              width={48}
              height={62}
              alt=""
              className="earned-color h-auto w-12 shrink-0"
            />
            <p className="text-[0.9375rem] leading-[1.5] text-ink-2">{LION_LINE}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
