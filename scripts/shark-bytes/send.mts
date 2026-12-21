// Emails a Shark Bytes issue. Uses any SMTP account; a Gmail app password works.
//
//   SMTP_USER=you@gmail.com SMTP_PASS=<app password> node scripts/shark-bytes/send.mts [YYYY-MM-DD]
//   MAIL_TO     who gets it (default: SMTP_USER)
//   SMTP_HOST   default smtp.gmail.com, SMTP_PORT default 465

import nodemailer from "nodemailer";
import { getIssues, issueNo, longDate, plainText, type Inline, type Issue } from "../../lib/shark-bytes.ts";

const SITE = "https://nate-fish.com/shark-bytes";

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const SERIF = "Georgia, 'Times New Roman', serif";
const SANS = "-apple-system, 'Helvetica Neue', Arial, sans-serif";
const MONO = "ui-monospace, Menlo, Consolas, monospace";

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

export function render(issue: Issue) {
  const url = `${SITE}/${issue.slug}`;
  const subject = `Shark Bytes ${issueNo(issue.number)}: ${issue.title}`;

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
        <div style="font-family:${MONO};font-size:11px;letter-spacing:.08em;text-transform:uppercase;color:#E0452B">Shark Bytes · Issue ${issueNo(issue.number)}</div>
        <div style="font-family:${MONO};font-size:11px;letter-spacing:.08em;text-transform:uppercase;color:#5F5D57;margin-top:6px">${esc(longDate(issue.date))} · Week of ${esc(issue.week)}</div>
        <h1 style="font-family:${SERIF};font-weight:normal;font-size:30px;line-height:1.15;color:#141412;margin:18px 0 0">${esc(issue.title)}</h1>
      </td></tr>
      ${sectionsHtml}
      <tr><td style="padding:24px 0;border-top:1px solid #141412;font-family:${MONO};font-size:11px;letter-spacing:.06em;text-transform:uppercase">
        <a href="${url}" style="color:#141412">Read it on the site →</a>
      </td></tr>
    </table>
  </td></tr></table></body></html>`;

  const plain = [
    subject,
    `${longDate(issue.date)} · Week of ${issue.week}`,
    "",
    ...issue.sections.flatMap((s) => [s.heading.toUpperCase(), ...s.blocks.map((b) => `• ${text(b.parts)}`), ""]),
    url,
  ].join("\n");

  return { subject, html: body, text: plain, preview: issue.sections[0]?.blocks.map((b) => plainText(b.parts)).join(" ") ?? "" };
}

async function main() {
  const { SMTP_USER, SMTP_PASS } = process.env;
  if (!SMTP_USER || !SMTP_PASS) throw new Error("Set SMTP_USER and SMTP_PASS (GitHub Actions secrets).");
  const slug = process.argv[2];
  const issues = getIssues();
  const issue = slug ? issues.find((i) => i.slug === slug) : issues[0];
  if (!issue) throw new Error(slug ? `No issue ${slug}.` : "No issues yet.");

  const port = Number(process.env.SMTP_PORT || 465);
  const transport = nodemailer.createTransport({
    host: process.env.SMTP_HOST || "smtp.gmail.com",
    port,
    secure: port === 465,
    auth: { user: SMTP_USER, pass: SMTP_PASS },
  });
  const mail = render(issue);
  await transport.sendMail({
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
