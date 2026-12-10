import type { Metadata } from "next";
import { JetBrains_Mono, Newsreader } from "next/font/google";
import "./globals.css";
import Nav from "@/components/Nav";
import Menu from "@/components/Menu";
import { motionCssVars } from "@/lib/motion";
import { menuJournal } from "@/lib/journal";

// Variable font: `axes` (optical size) requires the full weight range, which covers
// the 400/500/600 DESIGN.md uses.
const newsreader = Newsreader({
  variable: "--font-newsreader",
  subsets: ["latin"],
  axes: ["opsz"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  weight: ["400", "500"],
});

export const metadata: Metadata = {
  title: "Dawson Do — CS student & engineer",
  description:
    "Portfolio of Dawson Do, a CS student at UAB building full-stack web, cloud, and applied ML systems.",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${newsreader.variable} ${jetbrainsMono.variable} h-full`}
      style={motionCssVars}
    >
      <body className="min-h-full bg-paper font-serif text-ink antialiased">
        {/* First focusable element; every page's <main> has id="main". */}
        <a
          href="#main"
          className="sr-only font-mono text-[0.8125rem] text-ink underline decoration-rule-2 underline-offset-4 focus:not-sr-only focus:fixed focus:left-4 focus:top-3 focus:z-[100] focus:inline-flex focus:min-h-11 focus:items-center focus:rounded-[6px] focus:border focus:border-rule focus:bg-card focus:px-4"
        >
          Skip to content
        </a>
        <Nav />
        {children}
        {/* The menu is a client component; the Journal is read here, on the server. */}
        <Menu journal={await menuJournal()} />
      </body>
    </html>
  );
}
