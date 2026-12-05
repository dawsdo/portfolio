import Hero from "@/components/Hero";
import SelectedWorkSection from "@/components/SelectedWorkSection";
import About from "@/components/About";
import WorkHistory from "@/components/WorkHistory";
import Stack from "@/components/Stack";
import Contact from "@/components/Contact";

// Single page: the old /about, /projects, /experience and /contact routes redirect to
// these sections' ids (#work, #about, #experience, #contact) via next.config.ts.
export default function Home() {
  return (
    <main>
      <Hero />
      <SelectedWorkSection />
      <About />
      <WorkHistory />
      <Stack />
      {/* Computed on the server (at build time for this static page) and passed down so
          the client component hydrates with the same value — no build-vs-visitor mismatch. */}
      <Contact year={new Date().getFullYear()} />
    </main>
  );
}
