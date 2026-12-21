import type { Metadata } from "next";

// The newsletter moved to /shark-bytes. A static site can't send a redirect, so this page does it.
export const metadata: Metadata = {
  title: "Shark Bytes",
  robots: { index: false },
  alternates: { canonical: "/shark-bytes" },
};

export default function NewsletterMoved() {
  return (
    <main className="wrap project-page">
      <meta httpEquiv="refresh" content="0; url=/shark-bytes" />
      <p className="mono-label">Moved to <a className="ul" href="/shark-bytes">Shark Bytes →</a></p>
    </main>
  );
}
