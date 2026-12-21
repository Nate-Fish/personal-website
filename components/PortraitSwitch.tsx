"use client";

import { useState } from "react";

// The About portrait: an ink drawing traced from the photo, with a switch to the photo itself.
export default function PortraitSwitch({ photo, drawing, alt }: { photo: string; drawing: string; alt: string }) {
  const [mode, setMode] = useState<"drawing" | "photo">("drawing");
  return (
    <div className="about-photo portrait">
      <figure className={`photo portrait-frame show-${mode}`} style={{ aspectRatio: "4 / 5" }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="pf-photo" src={photo} alt={mode === "photo" ? alt : ""} aria-hidden={mode !== "photo"} />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="pf-drawing" src={drawing} alt={mode === "drawing" ? `${alt}, as a line drawing` : ""} aria-hidden={mode !== "drawing"} />
        <span className="pf-mark" aria-hidden="true" />
      </figure>
      <div className="portrait-switch mono-label" role="group" aria-label="Show the portrait as">
        <button type="button" className={mode === "drawing" ? "on" : ""} aria-pressed={mode === "drawing"} onClick={() => setMode("drawing")}>Drawing</button>
        <span className="muted" aria-hidden="true">/</span>
        <button type="button" className={mode === "photo" ? "on" : ""} aria-pressed={mode === "photo"} onClick={() => setMode("photo")}>Photo</button>
      </div>
    </div>
  );
}
