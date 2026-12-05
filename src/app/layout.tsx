import type { Metadata } from "next";
import { JetBrains_Mono, Newsreader } from "next/font/google";
import "./globals.css";
import Nav from "@/components/Nav";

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

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${newsreader.variable} ${jetbrainsMono.variable} h-full`}
    >
      <body className="min-h-full bg-paper font-serif text-ink antialiased">
        <Nav />
        {children}
      </body>
    </html>
  );
}
