"use client";

import { useEffect } from "react";

/**
 * DESIGN.md "Journal" anchors: opens the folded month (<details>) holding the URL's
 * #target, on load and on hashchange, then scrolls to it. Without JS the link lands
 * on that month's summary.
 */
export default function OpenHashTarget() {
  useEffect(() => {
    const open = () => {
      const id = location.hash.slice(1); // slugs and dates: never percent-encoded
      const target = id ? document.getElementById(id) : null;
      const details = target?.closest("details");
      if (!target || !details || details.open) return;
      details.open = true;
      target.scrollIntoView();
    };
    open();
    window.addEventListener("hashchange", open);
    return () => window.removeEventListener("hashchange", open);
  }, []);
  return null;
}
