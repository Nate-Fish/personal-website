import { site } from "@/content/site";
import Header from "@/components/Header";
import Hero from "@/components/Hero";
import About from "@/components/About";
import Work from "@/components/Work";
import Projects from "@/components/Projects";
import Writing from "@/components/Writing";
import Beyond from "@/components/Beyond";
import Contact from "@/components/Contact";

const personJsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: site.name,
  url: site.url,
  jobTitle: "Product Manager",
  worksFor: { "@type": "Organization", name: "Palo Alto Networks" },
  alumniOf: { "@type": "CollegeOrUniversity", name: "University of California, Los Angeles" },
  sameAs: [site.linkedin],
};

export default function Home() {
  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <Header />
      <main id="main">
        <Hero />
        <About />
        <Work />
        <Projects />
        <Writing />
        <Beyond />
        <Contact />
      </main>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }} />
    </>
  );
}
