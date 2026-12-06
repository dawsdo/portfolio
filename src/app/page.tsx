import Hero from "@/components/Hero";
import Work from "@/components/Work";
import About from "@/components/About";
import Experience from "@/components/Experience";
import Toolkit from "@/components/Toolkit";
import Footer from "@/components/Footer";

// Single page in DESIGN.md's order. The old /about, /projects, /experience and /contact
// routes redirect to #about, #work, #experience and #contact via next.config.ts.
export default function Home() {
  return (
    <>
      <main id="main">
        <Hero />
        <Work />
        <About />
        <Experience />
        <Toolkit />
      </main>
      <Footer />
    </>
  );
}
