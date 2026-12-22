import { site } from "@/content/site";
import { sharkBytes } from "@/content/shark-bytes";
import { getEditions, getIssues, issueNo, plainText } from "@/lib/shark-bytes";

const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

// RSS for every edition, or for one.
export function sharkFeed(edition?: string) {
  const base = `${site.url}/shark-bytes`;
  const names = new Map(getEditions().map((e) => [e.id, e.name]));
  const items = getIssues(edition)
    .map((i) => {
      const summary = (i.sections[0]?.blocks ?? []).map((b) => `• ${plainText(b.parts)}`).join("\n");
      return `    <item>
      <title>${esc(`${names.get(i.edition) ?? i.edition} ${issueNo(i.number)}: ${i.title}`)}</title>
      <link>${base}/${i.path}</link>
      <guid isPermaLink="true">${base}/${i.path}</guid>
      <pubDate>${new Date(`${i.date}T14:00:00Z`).toUTCString()}</pubDate>
      <description>${esc(`${summary}\n\n${sharkBytes.disclaimer}`)}</description>
    </item>`;
    })
    .join("\n");
  const title = edition ? `${sharkBytes.name}: ${names.get(edition) ?? edition}` : sharkBytes.name;
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>${esc(title)}</title>
    <link>${edition ? `${base}/${edition}` : base}</link>
    <description>${esc(`${sharkBytes.dek} ${sharkBytes.disclaimer}`)}</description>
    <language>en-us</language>
${items}
  </channel>
</rss>
`;
  return new Response(xml, { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } });
}
