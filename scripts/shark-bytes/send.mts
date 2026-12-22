// Emails a Shark Bytes issue. Uses any SMTP account; a Gmail app password works.
//
//   SMTP_USER=you@gmail.com SMTP_PASS=<app password> node scripts/shark-bytes/send.mts [edition/YYYY-MM-DD]
//   MAIL_TO     who gets it (default: SMTP_USER)
//   SMTP_HOST   default smtp.gmail.com, SMTP_PORT default 465

import nodemailer from "nodemailer";
import { getEdition, getIssues, issueNo, longDate, plainText, type Inline, type Issue } from "../../lib/shark-bytes.ts";

export const SITE = "https://nate-fish.com/shark-bytes";
export const DISCLAIMER =
  "An independent side project. Not affiliated with, sponsored by or written for any employer, and separate from my day job. Built only from public sources.";

export const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export const SERIF = "Georgia, 'Times New Roman', serif";
export const SANS = "-apple-system, 'Helvetica Neue', Arial, sans-serif";
export const MONO = "ui-monospace, Menlo, Consolas, monospace";

function html(parts: Inline[]) {
  return parts
    .map((p) => {
      if (p.kind === "bold") return `<strong style="font-family:${SANS};font-weight:600;font-size:15px">${esc(p.text)}</strong>`;
      if (p.kind === "code") return `<code style="font-family:${MONO};font-size:13px">${esc(p.text)}</code>`;
      if (p.kind === "link")
        return `<a href="${esc(p.href)}" style="font-family:${MONO};font-size:12px;color:#5F5D57">${esc(p.text)}&nbsp;↗</a>`;
      return esc(p.text);
    })
    .join("");
}

function text(parts: Inline[]) {
  return parts.map((p) => (p.kind === "link" ? `${p.text} <${p.href}>` : p.text)).join("");
}

export const unsubHtml = (href?: string) =>
  href ? `<br><br><a href="${esc(href)}" style="color:#5F5D57">Unsubscribe</a>` : "";

export function render(issue: Issue, opts: { unsubscribe?: string } = {}) {
  const url = `${SITE}/${issue.path}`;
  const edition = getEdition(issue.edition)?.name ?? issue.edition;
  const subject = `Shark Bytes · ${edition} ${issueNo(issue.number)}: ${issue.title}`;

  const sectionsHtml = issue.sections
    .map((s, n) => {
      const lead = n === 0;
      const items = s.blocks
        .map(
          (b) =>
            `<li style="margin:0 0 ${lead ? 10 : 16}px;font-family:${SERIF};font-size:${lead ? 18 : 16}px;line-height:1.5;color:#141412">${html(b.parts)}</li>`,
        )
        .join("");
      return `<tr><td style="padding:24px 0 8px;border-top:1px solid #D6D1C6">
        <div style="font-family:${MONO};font-size:11px;letter-spacing:.08em;text-transform:uppercase;color:#5F5D57;margin-bottom:14px">${esc(s.heading)}</div>
        <${lead ? "ol" : "ul"} style="margin:0;padding-left:20px">${items}</${lead ? "ol" : "ul"}>
      </td></tr>`;
    })
    .join("");

  const body = `<!doctype html><html><body style="margin:0;background:#F3F0E8">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#F3F0E8"><tr><td align="center" style="padding:32px 16px">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:640px">
      <tr><td style="padding-bottom:20px">
        <div style="font-family:${MONO};font-size:11px;letter-spacing:.08em;text-transform:uppercase;color:#E0452B">Shark Bytes · ${esc(edition)} · Issue ${issueNo(issue.number)}</div>
        <div style="font-family:${MONO};font-size:11px;letter-spacing:.08em;text-transform:uppercase;color:#5F5D57;margin-top:6px">${esc(longDate(issue.date))} · Week of ${esc(issue.week)}</div>
        <h1 style="font-family:${SERIF};font-weight:normal;font-size:30px;line-height:1.15;color:#141412;margin:18px 0 0">${esc(issue.title)}</h1>
      </td></tr>
      ${sectionsHtml}
      <tr><td style="padding:24px 0;border-top:1px solid #141412;font-family:${MONO};font-size:11px;letter-spacing:.06em;text-transform:uppercase">
        <a href="${url}" style="color:#141412">Read it on the site →</a>
      </td></tr>
      <tr><td style="font-family:${MONO};font-size:11px;line-height:1.6;color:#5F5D57">${esc(DISCLAIMER)}${unsubHtml(opts.unsubscribe)}</td></tr>
    </table>
  </td></tr></table></body></html>`;

  const plain = [
    subject,
    `${longDate(issue.date)} · Week of ${issue.week}`,
    "",
    ...issue.sections.flatMap((s) => [s.heading.toUpperCase(), ...s.blocks.map((b) => `• ${text(b.parts)}`), ""]),
    url,
    "",
    DISCLAIMER,
    ...(opts.unsubscribe ? ["", `Unsubscribe: ${opts.unsubscribe}`] : []),
  ].join("\n");

  return { subject, html: body, text: plain, preview: issue.sections[0]?.blocks.map((b) => plainText(b.parts)).join(" ") ?? "" };
}

export function transport() {
  const { SMTP_USER, SMTP_PASS } = process.env;
  if (!SMTP_USER || !SMTP_PASS) throw new Error("Set SMTP_USER and SMTP_PASS (GitHub Actions secrets).");
  const port = Number(process.env.SMTP_PORT || 465);
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST || "smtp.gmail.com",
    port,
    secure: port === 465,
    auth: { user: SMTP_USER, pass: SMTP_PASS },
  });
}

async function main() {
  const { SMTP_USER } = process.env;
  // "dns/2026-12-21", or a bare date (DNS, from before editions), or nothing for the latest DNS issue.
  const arg = process.argv[2] ?? "";
  const path = arg.includes("/") ? arg : arg ? `dns/${arg}` : "";
  const issues = getIssues(path ? undefined : "dns");
  const issue = path ? issues.find((i) => i.path === path) : issues[0];
  if (!issue) throw new Error(path ? `No issue ${path}.` : "No issues yet.");

  const mail = render(issue);
  await transport().sendMail({
    from: `"Shark Bytes" <${process.env.MAIL_FROM || SMTP_USER}>`,
    to: process.env.MAIL_TO || SMTP_USER,
    subject: mail.subject,
    text: mail.text,
    html: mail.html,
  });
  console.log(`Sent "${mail.subject}".`);
}

if (process.argv[1]?.endsWith("send.mts")) {
  main().catch((err) => {
    console.error(err instanceof Error ? err.message : err);
    process.exit(1);
  });
}
