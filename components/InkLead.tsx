"use client";

import { useEffect, useRef, useState } from "react";

// A paragraph whose words fill with ink as it scrolls through the viewport.
export default function InkLead({ text }: { text: string }) {
  const words = text.split(" ");
  const ref = useRef<HTMLParagraphElement>(null);
  const [inked, setInked] = useState(words.length); // fully inked without JS

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight;
      // Starts when the top passes 85% of the screen, done when the bottom reaches 45%.
      const p = (vh * 0.85 - r.top) / (vh * 0.85 - vh * 0.45 + r.height);
      setInked(Math.round(Math.max(0, Math.min(1, p)) * words.length));
    };
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(update); };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [words.length]);

  return (
    <p ref={ref} className="ink-lead">
      <span className="sr-only">{text}</span>
      {words.map((w, i) => (
        <span key={i} aria-hidden="true" className={i < inked ? "on" : undefined}>{w}{i < words.length - 1 ? " " : ""}</span>
      ))}
    </p>
  );
}
