import type { Metadata } from "next";
import Header from "@/components/Header";
import SectionLabel from "@/components/SectionLabel";

export const metadata: Metadata = { title: "Page not found", robots: { index: false } };

export default function NotFound() {
  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <Header home="/" />
      <main id="main" className="wrap project-page">
        <div className="grid pp-head">
          <span className="side"><SectionLabel>404</SectionLabel></span>
          <h1 className="pp-title">Nothing here.</h1>
          <p className="display-serif pp-dek">This page doesn&apos;t exist, or it moved.</p>
          <p className="pp-meta mono-label"><a className="ul" href="/">← Back to the homepage</a></p>
        </div>
      </main>
    </>
  );
}
