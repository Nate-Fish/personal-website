// Emails new Shark Bytes issues to everyone who signed up on the site.
//
//   SEND_TOKEN=… SMTP_USER=… SMTP_PASS=… node scripts/shark-bytes/send-subscribers.mts dns/2026-12-28 web/2026-12-28 …
//
// Fetches the subscriber list from the site's Worker (/api/subscribers, guarded by SEND_TOKEN),
// then sends each subscriber one email with the new issues from the editions they picked:
// the full issue if it's one edition, or a digest of each edition's brief if it's several.
// DRY_RUN=1 prints who would get what without sending.

import fs from "node:fs";
import { briefItems, getEdition, getIssues, issueNo, type Issue } from "../../lib/shark-bytes.ts";
import { DISCLAIMER, MONO, SANS, SERIF, SITE, esc, render, transport, unsubHtml } from "./send.mts";

const API = process.env.SUBSCRIBERS_URL || "https://nate-fish.com/api/subscribers";
const ORIGIN = new URL(API).origin;
type Sub = { email: string; editions: string[]; token: string };

export function digest(issues: Issue[], unsubscribe: string) {
  const week = issues[0].week;
  const subject = `Shark Bytes · week of ${week}: ${issues.length} editions`;
  const blocks = issues
    .map((i) => {
      const name = getEdition(i.edition)?.name ?? i.edition;
      const items = briefItems(i)
        .map(
          (b) =>
            `<li style="margin:0 0 10px;font-family:${SANS};font-size:15px;line-height:1.5;color:#141412">${esc(b.text)}${
              b.source ? ` <a href="${esc(b.source.href)}" style="font-family:${MONO};font-size:12px;color:#5F5D57">${esc(b.source.name)}&nbsp;↗</a>` : ""
            }</li>`,
        )
        .join("");
      return `<tr><td style="padding:24px 0 12px;border-top:1px solid #D6D1C6">
        <div style="font-family:${MONO};font-size:11px;letter-spacing:.08em;text-transform:uppercase;color:#E0452B">${esc(name)} · Issue ${issueNo(i.number)}</div>
        <div style="font-family:${SERIF};font-size:22px;line-height:1.25;color:#141412;margin:8px 0 14px">${esc(i.title)}</div>
        <ul style="margin:0;padding-left:20px">${items}</ul>
        <a href="${SITE}/${i.path}" style="font-family:${MONO};font-size:11px;letter-spacing:.06em;text-transform:uppercase;color:#141412">Read the full issue →</a>
      </td></tr>`;
    })
    .join("");
  const html = `<!doctype html><html><body style="margin:0;background:#F3F0E8">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#F3F0E8"><tr><td align="center" style="padding:32px 16px">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:640px">
      <tr><td style="padding-bottom:20px">
        <div style="font-family:${MONO};font-size:11px;letter-spacing:.08em;text-transform:uppercase;color:#E0452B">Shark Bytes</div>
        <h1 style="font-family:${SERIF};font-weight:normal;font-size:30px;line-height:1.15;color:#141412;margin:12px 0 0">Your editions, week of ${esc(week)}</h1>
      </td></tr>
      ${blocks}
      <tr><td style="padding:24px 0;border-top:1px solid #141412;font-family:${MONO};font-size:11px;line-height:1.6;color:#5F5D57">${esc(DISCLAIMER)}${unsubHtml(unsubscribe)}</td></tr>
    </table>
  </td></tr></table></body></html>`;
  const text = [
    `Shark Bytes · week of ${week}`,
    "",
    ...issues.flatMap((i) => [
      `${(getEdition(i.edition)?.name ?? i.edition).toUpperCase()} · ${issueNo(i.number)}: ${i.title}`,
      ...briefItems(i).map((b) => `• ${b.text}${b.source ? ` ${b.source.href}` : ""}`),
      `${SITE}/${i.path}`,
      "",
    ]),
    DISCLAIMER,
    "",
    `Unsubscribe: ${unsubscribe}`,
  ].join("\n");
  return { subject, html, text };
}

async function main() {
  const paths = process.argv.slice(2).filter(Boolean);
  if (!paths.length) return console.log("No new issues.");
  const all = getIssues();
  const issues = paths.map((p) => all.find((i) => i.path === p)).filter((i): i is Issue => !!i);
  if (!issues.length) throw new Error(`No issues found for ${paths.join(", ")}.`);

  const token = process.env.SEND_TOKEN;
  if (!token) return console.log("SEND_TOKEN isn't set, so subscriber emails are off.");
  const res = await fetch(API, { headers: { Authorization: `Bearer ${token}` } });
  if (!res.ok) throw new Error(`Subscriber list: HTTP ${res.status}`);
  const { subscribers } = (await res.json()) as { subscribers: Sub[] };
  console.log(`${subscribers.length} subscribers, ${issues.length} new issues.`);

  const dry = process.env.DRY_RUN === "1";
  const mailer = dry ? null : transport();
  const from = `"Shark Bytes" <${process.env.MAIL_FROM || process.env.SMTP_USER}>`;
  let sent = 0;
  let failed = 0;
  for (const s of subscribers) {
    const mine = issues.filter((i) => s.editions.includes(i.edition));
    if (!mine.length) continue;
    const unsubscribe = `${ORIGIN}/unsubscribe?e=${encodeURIComponent(s.email)}&t=${s.token}`;
    const mail = mine.length === 1 ? render(mine[0], { unsubscribe }) : digest(mine, unsubscribe);
    if (dry) {
      console.log(`would send "${mail.subject}" (${mine.map((i) => i.edition).join(", ")})`);
      if (process.env.DRY_RUN_OUT) fs.writeFileSync(process.env.DRY_RUN_OUT, mail.html);
      continue;
    }
    try {
      await mailer!.sendMail({
        from,
        to: s.email,
        subject: mail.subject,
        text: mail.text,
        html: mail.html,
        headers: { "List-Unsubscribe": `<${unsubscribe}>`, "List-Unsubscribe-Post": "List-Unsubscribe=One-Click" },
      });
      sent++;
    } catch (err) {
      failed++;
      console.error(`Failed for one subscriber: ${err instanceof Error ? err.message : err}`);
    }
    await new Promise((r) => setTimeout(r, 1500)); // stay well under Gmail's sending limits
  }
  console.log(`Sent ${sent}, failed ${failed}.`);
  if (failed && !sent) process.exit(1);
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
});
