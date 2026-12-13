import { EMAIL, footerLine, GITHUB, LINKEDIN, RESUME_HREF } from "@/data/profile";
import { NewTabHint, TEXT_LINK } from "@/components/ui";

const LINKS = [
  { label: "GitHub", href: GITHUB.href },
  { label: "LinkedIn", href: LINKEDIN.href },
  { label: "Résumé", href: RESUME_HREF },
];

/** `column`: the page's max-width class (ui.tsx), so the footer matches its column. */
export default function Footer({ column = "max-w-[880px]" }: { column?: string }) {
  return (
    <footer id="contact" className={`mx-auto ${column} px-8 pb-16`}>
      <div className="border-t border-rule pt-10">
        <p className="text-xl text-ink">
          Say hello:{" "}
          <a
            href={`mailto:${EMAIL}`}
            className="inline-flex min-h-11 items-center underline decoration-rule-2 underline-offset-4 hover:decoration-ink"
          >
            {EMAIL}
          </a>
        </p>
        <ul className="mt-3 flex flex-wrap gap-x-6">
          {LINKS.map(({ label, href }) => (
            <li key={label}>
              <a href={href} target="_blank" rel="noopener noreferrer" className={TEXT_LINK}>
                {label}&nbsp;<span aria-hidden="true">↗</span>
                <NewTabHint />
              </a>
            </li>
          ))}
        </ul>
        <p className="mt-8 font-mono text-xs text-muted">{footerLine()}</p>
      </div>
    </footer>
  );
}
