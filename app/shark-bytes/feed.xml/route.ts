import { site } from "@/content/site";
import { sharkBytes } from "@/content/shark-bytes";
import { getIssues, issueNo, plainText } from "@/lib/shark-bytes";

export const dynamic = "force-static";

const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export function GET() {
  const base = `${site.url}/shark-bytes`;
  const items = getIssues()
    .map((i) => {
      const summary = (i.sections[0]?.blocks ?? []).map((b) => `• ${plainText(b.parts)}`).join("\n");
      return `    <item>
      <title>${esc(`${issueNo(i.number)}: ${i.title}`)}</title>
      <link>${base}/${i.slug}</link>
      <guid isPermaLink="true">${base}/${i.slug}</guid>
      <pubDate>${new Date(`${i.date}T14:00:00Z`).toUTCString()}</pubDate>
      <description>${esc(summary)}</description>
    </item>`;
    })
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>${esc(sharkBytes.name)}</title>
    <link>${base}</link>
    <description>${esc(sharkBytes.dek)}</description>
    <language>en-us</language>
${items}
  </channel>
</rss>
`;
  return new Response(xml, { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } });
}
