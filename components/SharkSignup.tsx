"use client";

import { useState } from "react";

// Email signup for the editions the reader has picked. Posts to the Worker at /api/subscribe.
export default function SharkSignup({ editions, names }: { editions: string[]; names: Record<string, string> }) {
  const [email, setEmail] = useState("");
  const [website, setWebsite] = useState(""); // hidden from people; bots fill it
  const [state, setState] = useState<{ kind: "idle" | "sending" | "done" | "error"; msg?: string }>({ kind: "idle" });
  const label = (id: string) => names[id] ?? id;
  const all = editions.length === Object.keys(names).length;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setState({ kind: "sending" });
    try {
      const res = await fetch("/api/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, editions, website }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) throw new Error(data.error || "Couldn't sign you up. Try again in a minute.");
      setState({ kind: "done", msg: data.updated ? "You were already subscribed. Your editions are updated." : "You're in. A welcome email is on its way, and the next issue lands Wednesday at 9 AM Pacific." });
    } catch (err) {
      setState({ kind: "error", msg: err instanceof Error ? err.message : "Couldn't sign you up." });
    }
  }

  return (
    <section className="sb-signup" aria-labelledby="signup-label">
      <div className="grid sb-signup-head">
        <h2 id="signup-label" className="h-reset side mono-label">Get it by email</h2>
        <div className="sb-signup-body">
          {state.kind === "done" ? (
            <p className="sb-signup-done">{state.msg}</p>
          ) : (
            <form className="sb-signup-form" onSubmit={submit}>
              <label className="sr-only" htmlFor="sb-email">Email address</label>
              <input
                id="sb-email"
                type="email"
                required
                autoComplete="email"
                placeholder="you@company.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
              <input className="sb-hp" tabIndex={-1} autoComplete="off" aria-hidden="true" name="website" value={website} onChange={(e) => setWebsite(e.target.value)} />
              <button type="submit" className="sb-copy mono-label" disabled={state.kind === "sending" || !editions.length}>
                <span className="mark" aria-hidden="true" />
                {state.kind === "sending" ? "Signing up…" : "Subscribe"}
              </button>
            </form>
          )}
          <p className="note sb-signup-note">
            {all ? "Every edition, " : `${editions.map(label).join(", ")}, `}
            once a week, Wednesdays at 9 AM Pacific. Change your picks above. Your email is only used to send Shark Bytes, and every email has a one-click unsubscribe.
          </p>
          {state.kind === "error" ? <p className="note sb-signup-error" role="alert">{state.msg}</p> : null}
        </div>
      </div>
    </section>
  );
}
