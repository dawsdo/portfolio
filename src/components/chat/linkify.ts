// Splits an assistant reply into plain-text parts and internal case-study links.
// Only an exact `/projects/<slug>` token whose slug is in `knownSlugs` becomes a link,
// and the href is rebuilt from the known slug — never taken from model output — so the
// model can't produce an arbitrary or external link. Everything else stays plain text
// (React escapes it when rendered).

export type ReplyPart = { kind: "text"; text: string } | { kind: "link"; text: string; href: string };

const PROJECT_PATH = /\/projects\/([a-z0-9-]+)/g;
// A match glued to these chars is part of a larger URL/path (e.g. "https://x.com/projects/a"
// or "/projects/a/b"), not a standalone path, so it stays text.
const GLUED_BEFORE = /[\w/.:-]/;
const GLUED_AFTER = /[\w/-]/;

export function splitProjectLinks(text: string, knownSlugs: readonly string[]): ReplyPart[] {
  const parts: ReplyPart[] = [];
  let last = 0;
  for (const m of text.matchAll(PROJECT_PATH)) {
    const start = m.index;
    const end = start + m[0].length;
    const slug = m[1];
    if (!knownSlugs.includes(slug)) continue;
    if (start > 0 && GLUED_BEFORE.test(text[start - 1])) continue;
    if (end < text.length && GLUED_AFTER.test(text[end])) continue;
    if (start > last) parts.push({ kind: "text", text: text.slice(last, start) });
    parts.push({ kind: "link", text: m[0], href: `/projects/${slug}` });
    last = end;
  }
  if (last < text.length) parts.push({ kind: "text", text: text.slice(last) });
  return parts;
}
