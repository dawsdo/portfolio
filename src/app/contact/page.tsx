import type { Metadata } from "next";
import Contact from "@/components/Contact";

export const metadata: Metadata = {
  title: "Contact — Dawson Do",
  description: "Get in touch with Dawson Do.",
};

export default function ContactPage() {
  return (
    <main>
      {/* Computed on the server (at build time for this static page) and passed down so
          the client component hydrates with the same value — no build-vs-visitor mismatch. */}
      <Contact year={new Date().getFullYear()} />
    </main>
  );
}
