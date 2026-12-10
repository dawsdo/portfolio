import { Children, type ComponentProps, type ReactNode } from "react";

// MDX component overrides shared by case studies and Journal posts. Typography lives
// in globals.css (.case-study). Dawson's "[placeholder: …]" notes get the placeholder
// style the home page uses for missing facts (mono 13px, muted), so they read as
// notes, not prose.
const PLACEHOLDER = /(\[placeholder[^\]]*\])/;
const markPlaceholders = (children: ReactNode) =>
  Children.map(children, (child) =>
    typeof child === "string"
      ? child.split(PLACEHOLDER).map((part, i) =>
          i % 2 ? (
            <span key={i} className="font-mono text-[0.8125rem] text-muted">
              {part}
            </span>
          ) : (
            part
          ),
        )
      : child,
  );

export const mdxComponents = {
  p: ({ children }: { children?: ReactNode }) => <p>{markPlaceholders(children)}</p>,
  li: ({ children }: { children?: ReactNode }) => <li>{markPlaceholders(children)}</li>,
};

/** Journal posts add: "↗" on external links (same tab), lazy images (DESIGN.md "Journal"). */
export const postComponents = {
  ...mdxComponents,
  a: ({ href = "", children }: ComponentProps<"a">) => (
    <a href={href}>
      {children}
      {/^https?:\/\//.test(href) && <span aria-hidden="true">&nbsp;↗</span>}
    </a>
  ),
  // Plain <img>: Markdown images carry no dimensions for next/image. Always in color
  // (DESIGN.md principle 2).
  // eslint-disable-next-line @next/next/no-img-element
  img: ({ src, alt }: ComponentProps<"img">) => <img src={src} alt={alt} loading="lazy" decoding="async" />,
};
