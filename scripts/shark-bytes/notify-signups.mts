// Emails Nate when new readers sign up for Shark Bytes. Run on a schedule by
// .github/workflows/shark-bytes-signups.yml. Sends to MAIL_TO (or SMTP_USER) through the
// same Gmail account as the issues, then clears the signups it reported.

import { getEditions } from "../../lib/shark-bytes.ts";
import { MONO, SANS, SERIF, esc, transport } from "./send.mts";

const ORIGIN = process.env.SITE_ORIGIN || "https://nate-fish.com";
type Signup = { key: string; email: string; editions: string[]; created: string };

async function main() {
  const token = process.env.SEND_TOKEN;
  if (!token) return console.log("SEND_TOKEN isn't set.");
  const headers = { Authorization: `Bearer ${token}` };
  const res = await fetch(`${ORIGIN}/api/new-signups`, { headers });
  if (!res.ok) throw new Error(`New signups: HTTP ${res.status}`);
  const { signups } = (await res.json()) as { signups: Signup[] };
  if (!signups.length) return console.log("No new signups.");

  const all = getEditions();
  const names = new Map(all.map((e) => [e.id, e.name]));
  const label = (ids: string[]) => (ids.length === all.length ? "All editions" : ids.map((i) => names.get(i) ?? i).join(", "));
  const when = (iso: string) =>
    new Date(iso).toLocaleString("en-US", { timeZone: "America/Los_Angeles", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });

  const n = signups.length;
  const subject = n === 1 ? `New Shark Bytes subscriber: ${signups[0].email}` : `${n} new Shark Bytes subscribers`;
  const rows = signups
    .map(
      (s) =>
        `<tr><td style="padding:10px 8px;border-bottom:1px solid #D6D1C6;font-family:${SANS};font-size:15px">${esc(s.email)}</td><td style="padding:10px 8px;border-bottom:1px solid #D6D1C6;font-family:${SANS};font-size:14px;color:#5F5D57">${esc(label(s.editions))}</td><td style="padding:10px 8px;border-bottom:1px solid #D6D1C6;font-family:${MONO};font-size:12px;color:#5F5D57">${esc(when(s.created))}</td></tr>`,
    )
    .join("");
  const html = `<!doctype html><html><body style="margin:0;background:#F3F0E8"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#F3F0E8"><tr><td align="center" style="padding:32px 16px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:640px">
<tr><td style="padding-bottom:16px"><div style="font-family:${MONO};font-size:11px;letter-spacing:.08em;text-transform:uppercase;color:#E0452B">Shark Bytes</div>
<h1 style="font-family:${SERIF};font-weight:normal;font-size:28px;color:#141412;margin:12px 0 0">${n === 1 ? "A new subscriber" : `${n} new subscribers`}</h1></td></tr>
<tr><td><table role="presentation" width="100%" cellpadding="0" cellspacing="0">${rows}</table></td></tr>
<tr><td style="padding:20px 0;font-family:${MONO};font-size:11px;letter-spacing:.06em;text-transform:uppercase"><a href="${ORIGIN}/admin" style="color:#141412">See everyone →</a></td></tr>
</table></td></tr></table></body></html>`;
  const text = [subject, "", ...signups.map((s) => `${s.email} · ${label(s.editions)} · ${when(s.created)}`), "", `${ORIGIN}/admin`].join("\n");

  const user = process.env.SMTP_USER;
  await transport().sendMail({ from: `"Shark Bytes" <${process.env.MAIL_FROM || user}>`, to: process.env.MAIL_TO || user, subject, text, html });
  const del = await fetch(`${ORIGIN}/api/new-signups`, {
    method: "DELETE",
    headers: { ...headers, "Content-Type": "application/json" },
    body: JSON.stringify({ keys: signups.map((s) => s.key) }),
  });
  if (!del.ok) throw new Error(`Clearing signups: HTTP ${del.status}`);
  console.log(`Reported ${n} new ${n === 1 ? "signup" : "signups"}.`);
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
});
