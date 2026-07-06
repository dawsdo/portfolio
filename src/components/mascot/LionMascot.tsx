// Múa Lân (lion dance) mascot — current approved design per MASCOT.md.
//
// This is intentionally a self-contained, swappable unit: callers (ChatBubble, the chat
// panel header) only ever render <LionMascot className="..." /> and never reach into its
// internals. Replacing the illustration later — a different SVG, a raster asset, whatever —
// means editing only this file.
//
// Palette is exempt from DESIGN.md's single-lavender/no-second-color rules (see the
// "Chatbot mascot" carve-out in CLAUDE.md): this uses the traditional lion-dance red/gold
// palette. Lavender appears once, as the forehead-mirror glass, which is optional per the
// carve-out, not required.

export default function LionMascot({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 120 110"
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      <ellipse cx="11" cy="26" rx="12" ry="18" fill="#8a2420" transform="rotate(-38 11 26)" />
      <ellipse cx="10" cy="24" rx="7" ry="11" fill="#eab13a" transform="rotate(-38 10 24)" />
      <ellipse cx="109" cy="26" rx="12" ry="18" fill="#8a2420" transform="rotate(38 109 26)" />
      <ellipse cx="110" cy="24" rx="7" ry="11" fill="#eab13a" transform="rotate(38 110 24)" />
      <rect x="14" y="24" width="92" height="80" rx="30" fill="#c8362e" />
      <circle cx="26" cy="28" r="9" fill="#fbf3e6" />
      <circle cx="43" cy="23" r="10" fill="#fbf3e6" />
      <circle cx="60" cy="21" r="10" fill="#fbf3e6" />
      <circle cx="77" cy="23" r="10" fill="#fbf3e6" />
      <circle cx="94" cy="28" r="9" fill="#fbf3e6" />
      <circle cx="34" cy="32" r="7" fill="#eab13a" />
      <circle cx="47" cy="29" r="7" fill="#eab13a" />
      <circle cx="60" cy="28" r="7" fill="#eab13a" />
      <circle cx="73" cy="29" r="7" fill="#eab13a" />
      <circle cx="86" cy="32" r="7" fill="#eab13a" />
      <circle cx="60" cy="20" r="9.5" fill="#eab13a" />
      <circle cx="60" cy="20" r="6" fill="#5e6ad2" />
      <circle cx="57.8" cy="17.8" r="1.8" fill="#fbf3e6" />
      <path
        d="M20,50
           C22,38 36,34 46,38
           C52,34 68,34 74,38
           C84,34 98,38 100,50
           C100,54 96,56 92,54
           Q94,50 90,48
           C90,52 84,54 80,51
           Q82,47 77,46
           C74,50 66,51 62,48
           Q60,45 58,48
           C54,51 46,50 43,46
           Q38,47 40,51
           C36,54 30,52 30,48
           Q26,50 28,54
           C24,56 20,54 20,50 Z"
        fill="#8a2420"
      />
      <ellipse cx="35" cy="50" rx="9" ry="3" fill="#eab13a" />
      <ellipse cx="85" cy="50" rx="9" ry="3" fill="#eab13a" />
      <circle cx="40" cy="65" r="13.5" fill="#eab13a" />
      <circle cx="80" cy="65" r="13.5" fill="#eab13a" />
      <circle cx="40" cy="65" r="10" fill="#fbf3e6" />
      <circle cx="80" cy="65" r="10" fill="#fbf3e6" />
      <circle cx="41.5" cy="66.5" r="6" fill="#2a1f1f" />
      <circle cx="78.5" cy="66.5" r="6" fill="#2a1f1f" />
      <circle cx="38.8" cy="63.2" r="2.2" fill="#ffffff" />
      <circle cx="75.8" cy="63.2" r="2.2" fill="#ffffff" />
      <circle cx="44" cy="69.5" r="1" fill="#ffffff" />
      <circle cx="81" cy="69.5" r="1" fill="#ffffff" />
      <path
        d="M46,76 C46,72 50,70 60,70 C70,70 74,72 74,76 C74,80 70,82 60,82 C50,82 46,80 46,76 Z"
        fill="#eab13a"
      />
      <circle cx="50" cy="78.5" r="2" fill="#8a2420" />
      <circle cx="70" cy="78.5" r="2" fill="#8a2420" />
      <path d="M26,86 Q60,114 94,86 Q60,98 26,86 Z" fill="#8a2420" />
      <path d="M28,86.5 Q60,96 92,86.5 Q60,93 28,86.5 Z" fill="#eab13a" />
      <path d="M36,88.5 L41,88.5 L38.5,94 Z" fill="#fbf3e6" />
      <path d="M48,90.5 L53,90.5 L50.5,96.5 Z" fill="#fbf3e6" />
      <path d="M67,90.5 L72,90.5 L69.5,96.5 Z" fill="#fbf3e6" />
      <path d="M79,88.5 L84,88.5 L81.5,94 Z" fill="#fbf3e6" />
      <path d="M22,74 Q28,72 30,78 Q26,82 22,79 Q20,76 22,74 Z" fill="#eab13a" />
      <path d="M98,74 Q92,72 90,78 Q94,82 98,79 Q100,76 98,74 Z" fill="#eab13a" />
    </svg>
  );
}
