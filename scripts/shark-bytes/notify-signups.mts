// Handles new Shark Bytes signups. Run on a schedule by .github/workflows/shark-bytes-signups.yml.
// Sends each new subscriber a thank-you email, emails Nate (MAIL_TO or SMTP_USER) a list of
// who signed up, then clears the signups it handled. Same Gmail account as the issues.

import { getEditions, getIssues } from "../../lib/shark-bytes.ts";
import { DISCLAIMER, MONO, SANS, SERIF, SITE, esc, transport, unsubHtml } from "./send.mts";

const ORIGIN = process.env.SITE_ORIGIN || "https://nate-fish.com";
type Signup = { key: string; email: string; editions: string[]; created: string; token: string | null };

export function welcome(s: Signup, names: Map<string, string>, total: number) {
  const unsubscribe = `${ORIGIN}/unsubscribe?e=${encodeURIComponent(s.email)}&t=${s.token}`;
  const picks = s.editions.length === total ? ["Every edition"] : s.editions.map((i) => names.get(i) ?? i);
  const latest = s.editions
    .map((id) => getIssues(id)[0])
    .filter((i) => i)
    .map((i) => ({ name: names.get(i.edition) ?? i.edition, title: i.title, href: `${SITE}/${i.path}` }));
  const subject = "Thanks for subscribing to Shark Bytes";
  const li = (t: string) => `<li style="margin:0 0 8px;font-family:${SANS};font-size:15px;line-height:1.5;color:#141412">${t}</li>`;
  const html = `<!doctype html><html><body style="margin:0;background:#F3F0E8"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#F3F0E8"><tr><td align="center" style="padding:32px 16px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:640px">
<tr><td style="padding-bottom:12px"><div style="font-family:${MONO};font-size:11px;letter-spacing:.08em;text-transform:uppercase;color:#E0452B">Shark Bytes</div>
<h1 style="font-family:${SERIF};font-weight:normal;font-size:30px;line-height:1.15;color:#141412;margin:12px 0 0">Thanks for subscribing.</h1></td></tr>
<tr><td style="padding:8px 0 20px;font-family:${SERIF};font-size:18px;line-height:1.5;color:#141412">Shark Bytes is a short weekly read on the network security market: who shipped what, what attackers are doing, and what it means. Your first issue arrives Wednesday at 9 AM Pacific.</td></tr>
<tr><td style="padding:20px 0 8px;border-top:1px solid #D6D1C6"><div style="font-family:${MONO};font-size:11px;letter-spacing:.08em;text-transform:uppercase;color:#5F5D57;margin-bottom:12px">Your editions</div><ul style="margin:0;padding-left:20px">${picks.map((p) => li(esc(p))).join("")}</ul></td></tr>
${latest.length ? `<tr><td style="padding:20px 0 8px;border-top:1px solid #D6D1C6"><div style="font-family:${MONO};font-size:11px;letter-spacing:.08em;text-transform:uppercase;color:#5F5D57;margin-bottom:12px">Catch up on the latest</div><ul style="margin:0;padding-left:20px">${latest.map((l) => li(`<a href="${esc(l.href)}" style="color:#141412">${esc(l.name)}: ${esc(l.title)}</a>`)).join("")}</ul></td></tr>` : ""}
<tr><td style="padding:20px 0;border-top:1px solid #141412;font-family:${MONO};font-size:11px;line-height:1.6;color:#5F5D57">To change your editions, pick them on <a href="${SITE}" style="color:#5F5D57">the Shark Bytes page</a> and sign up again with the same email.<br><br>${esc(DISCLAIMER)}${unsubHtml(unsubscribe)}</td></tr>
</table></td></tr></table></body></html>`;
  const text = [
    "Thanks for subscribing to Shark Bytes.",
    "",
    "A short weekly read on the network security market: who shipped what, what attackers are doing, and what it means. Your first issue arrives Wednesday at 9 AM Pacific.",
    "",
    "Your editions:",
    ...picks.map((p) => `• ${p}`),
    ...(latest.length ? ["", "Catch up on the latest:", ...latest.map((l) => `• ${l.name}: ${l.title} ${l.href}`)] : []),
    "",
    `To change your editions, pick them on ${SITE} and sign up again with the same email.`,
    "",
    DISCLAIMER,
    "",
    `Unsubscribe: ${unsubscribe}`,
  ].join("\n");
  return { subject, html, text, unsubscribe };
}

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
  const from = `"Shark Bytes" <${process.env.MAIL_FROM || user}>`;
  const mailer = transport();
  // Thank-you emails first. Skip anyone who already unsubscribed (no token).
  for (const s of signups) {
    if (!s.token) continue;
    const w = welcome(s, names, all.length);
    try {
      await mailer.sendMail({
        from,
        to: s.email,
        subject: w.subject,
        text: w.text,
        html: w.html,
        headers: { "List-Unsubscribe": `<${w.unsubscribe}>`, "List-Unsubscribe-Post": "List-Unsubscribe=One-Click" },
      });
    } catch (err) {
      console.error(`Welcome email failed for one signup: ${err instanceof Error ? err.message : err}`);
    }
  }
  await mailer.sendMail({ from, to: process.env.MAIL_TO || user, subject, text, html });
  const del = await fetch(`${ORIGIN}/api/new-signups`, {
    method: "DELETE",
    headers: { ...headers, "Content-Type": "application/json" },
    body: JSON.stringify({ keys: signups.map((s) => s.key) }),
  });
  if (!del.ok) throw new Error(`Clearing signups: HTTP ${del.status}`);
  console.log(`Reported ${n} new ${n === 1 ? "signup" : "signups"}.`);
}

if (process.argv[1]?.endsWith("notify-signups.mts")) {
  main().catch((err) => {
    console.error(err instanceof Error ? err.message : err);
    process.exit(1);
  });
}
