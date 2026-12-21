"use client";

import { useEffect, useRef, useState } from "react";
import { nav, site } from "@/content/site";

// On the homepage links are plain #anchors; on other pages they point back to "/#section".
export default function Header({ home = "" }: { home?: string }) {
  const [open, setOpen] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);
  const openRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
      if (e.key !== "Tab") return;
      // Keep keyboard focus inside the open menu.
      const items = overlayRef.current?.querySelectorAll<HTMLElement>("a, button");
      if (!items?.length) return;
      const first = items[0], last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
      openRef.current?.focus();
    };
  }, [open]);

  return (
    <header className="site-header wrap">
      <a href={home ? "/" : "#top"} className="ul name">{site.name}</a>
      <nav aria-label="Sections" className="nav-desktop mono-label">
        {nav.map((n) => (
          <a key={n.href} className="ul" href={home + n.href}>{n.no} {n.label}</a>
        ))}
      </nav>
      <button ref={openRef} type="button" className="index-btn mono-label" aria-haspopup="dialog" aria-expanded={open} onClick={() => setOpen(true)}>
        <span className="mark" aria-hidden="true" />Index
      </button>
      {open && (
        <div ref={overlayRef} className="index-overlay" role="dialog" aria-modal="true" aria-label="Section index">
          <div className="index-top">
            <span className="name">{site.name}</span>
            <button ref={closeRef} type="button" className="mono-label plain-btn" onClick={() => setOpen(false)}>Close</button>
          </div>
          <nav className="index-list" aria-label="Sections">
            {nav.map((n) => (
              <a key={n.href} href={home + n.href} onClick={() => setOpen(false)}>
                <span className="mono-num">{n.no}</span>
                <span className="serif">{n.label === "Beyond" ? "Beyond work" : n.label}</span>
              </a>
            ))}
          </nav>
          <a className="link-accent mono-label" href={site.linkedin} target="_blank" rel="noopener">LinkedIn ↗</a>
        </div>
      )}
    </header>
  );
}
