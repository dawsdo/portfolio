import { Children, type ComponentProps, type ReactNode } from "react";

// MDX component overrides shared by case studies and Journal entries. Typography lives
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

/**
 * A heading with its id (remarkHeadingIds) and a "#" link to it that shows on hover.
 * The "#" is a mouse convenience, so it's hidden from screen readers and skipped by
 * Tab; on Journal days "On this day" is the keyboard-reachable way to the same anchors.
 */
const anchored = (Tag: "h2" | "h3") =>
  function Heading({ id, children }: ComponentProps<"h2">) {
    return (
      <Tag id={id}>
        {children}
        {id && (
          <a href={`#${id}`} className="heading-anchor" aria-hidden="true" tabIndex={-1}>
            #
          </a>
        )}
      </Tag>
    );
  };

/** Case studies and Journal entries: placeholder notes, heading "#" anchors. */
export const mdxComponents = {
  p: ({ children }: { children?: ReactNode }) => <p>{markPlaceholders(children)}</p>,
  li: ({ children }: { children?: ReactNode }) => <li>{markPlaceholders(children)}</li>,
  h2: anchored("h2"),
  h3: anchored("h3"),
};

/** Journal entries add: "↗" on external links (same tab), lazy images (DESIGN.md "Journal"). */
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
