"use client";

import { useState } from "react";
import type { BriefItem } from "@/lib/shark-bytes";

export type BriefGroup = { heading: string; items: BriefItem[] };

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

// Copies one or more briefs as rich text (links stay clickable in email, Docs and Slack)
// and as plain text with the URLs written out.
export default function SharkCopy({ groups, label = "Copy the brief" }: { groups: BriefGroup[]; label?: string }) {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");
  const live = groups.filter((g) => g.items.length);

  async function copy() {
    const plain = live
      .map((g) => [g.heading, ...g.items.map((i) => `• ${i.text}${i.source ? ` ${i.source.href}` : ""}`)].join("\n"))
      .join("\n\n");
    const html = live
      .map(
        (g) =>
          `<p><strong>${esc(g.heading)}</strong></p><ul>` +
          g.items.map((i) => `<li>${esc(i.text)}${i.source ? ` (<a href="${esc(i.source.href)}">${esc(i.source.name)}</a>)` : ""}</li>`).join("") +
          `</ul>`,
      )
      .join("");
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
    <>
      <button type="button" className="sb-copy mono-label" onClick={copy} disabled={!live.length}>
        <span className="mark" aria-hidden="true" />
        {state === "copied" ? "Copied" : state === "failed" ? "Couldn't copy" : label}
      </button>
      <span className="sr-only" aria-live="polite">{state === "copied" ? "Copied to clipboard" : ""}</span>
    </>
  );
}
