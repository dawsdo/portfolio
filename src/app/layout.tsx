import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import CursorEffects from "@/components/CursorEffects";
import FeedbackWidget from "@/components/FeedbackWidget";
import ChatWidget from "@/components/chat/ChatWidget";
import Nav from "@/components/Nav";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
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
      className={`${geistSans.variable} ${geistMono.variable} h-full`}
    >
      <body className="min-h-full bg-canvas text-ink antialiased">
        <Nav />
        {children}
        <CursorEffects />
        <FeedbackWidget />
        <ChatWidget />
      </body>
    </html>
  );
}
