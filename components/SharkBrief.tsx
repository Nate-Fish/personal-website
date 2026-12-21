"use client";

import { useState } from "react";
import type { BriefItem } from "@/lib/shark-bytes";

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

// The brief, with a button that copies it as rich text (links stay clickable in
// email, Docs and Slack) and as plain text with the URLs written out.
export default function SharkBrief({ items, heading }: { items: BriefItem[]; heading: string }) {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");

  const plain = [heading, ...items.map((i) => `• ${i.text}${i.source ? ` ${i.source.href}` : ""}`)].join("\n");
  const html =
    `<p><strong>${esc(heading)}</strong></p><ul>` +
    items.map((i) => `<li>${esc(i.text)}${i.source ? ` (<a href="${esc(i.source.href)}">${esc(i.source.name)}</a>)` : ""}</li>`).join("") +
    `</ul>`;

  async function copy() {
    try {
      if (typeof ClipboardItem !== "undefined" && navigator.clipboard.write) {
        await navigator.clipboard.write([
          new ClipboardItem({
            "text/html": new Blob([html], { type: "text/html" }),
            "text/plain": new Blob([plain], { type: "text/plain" }),
          }),
        ]);
      } else {
        await navigator.clipboard.writeText(plain);
      }
      setState("copied");
    } catch {
      setState("failed");
    }
    window.setTimeout(() => setState("idle"), 2200);
  }

  return (
    <div className="sb-brief">
      <ul>
        {items.map((i, n) => (
          <li key={n}>
            {i.text}
            {i.source ? (
              <>
                {" "}
                <a className="sb-src" href={i.source.href} target="_blank" rel="noopener">
                  {i.source.name}<span aria-hidden="true"> ↗</span>
                </a>
              </>
            ) : null}
          </li>
        ))}
      </ul>
      <button type="button" className="sb-copy mono-label" onClick={copy}>
        <span className="mark" aria-hidden="true" />
        {state === "copied" ? "Copied" : state === "failed" ? "Couldn't copy" : "Copy the brief"}
      </button>
      <span className="sr-only" aria-live="polite">{state === "copied" ? "Brief copied to clipboard" : ""}</span>
    </div>
  );
}
