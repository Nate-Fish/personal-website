// Writes this week's Shark Bytes issue to content/shark-bytes/YYYY-MM-DD.md.
//
// Claude searches the public web for the past seven days of DNS security news,
// then writes the issue in the same Markdown format as earlier issues.
// Every source link is checked against the pages Claude actually searched or fetched.
//
//   ANTHROPIC_API_KEY=… node scripts/shark-bytes/generate.mts
//   ISSUE_DATE=2026-12-28  pick the issue date (default: today, UTC)
//   FORCE=1                overwrite an existing issue for that date

import Anthropic from "@anthropic-ai/sdk";
import fs from "node:fs";
import path from "node:path";
import { getIssues, ISSUES_DIR, parseIssue, type Issue } from "../../lib/shark-bytes.ts";

const MODEL = "claude-opus-5-5";

// Who and what to watch. Edit freely; the prompt reads these lists.
const VENDORS = [
  "Cisco (Umbrella, Secure Access DNS Defense, OpenDNS)",
  "Infoblox (Threat Defense, Infoblox Threat Intel)",
  "Cloudflare (Gateway, 1.1.1.1 for Families, Zero Trust DNS)",
  "Zscaler",
  "Akamai (Secure Internet Access, DNS Posture Management)",
  "Fortinet (FortiGuard DNS filtering)",
  "Check Point (DNS Security, SASE)",
  "Netskope",
  "Microsoft (Zero Trust DNS, Defender, Azure DNS)",
  "Google (Cloud DNS, Chrome DNS changes)",
  "AWS (Route 53 Resolver DNS Firewall)",
  "DNSFilter, HYAS, EfficientIP, BlueCat, Vercara/DigiCert UltraDNS, NS1/IBM",
  "Public resolvers: Quad9, NextDNS, OpenDNS, Google Public DNS, 1.1.1.1",
];

const TOPICS = [
  "Product launches, features, pricing, packaging, end-of-sale notices and acquisitions by DNS security vendors",
  "DNS threat research: malicious domain infrastructure, registered domain generation, DNS tunneling and exfiltration, DNS hijacking, lookalike domains, fast flux, C2 over DNS or DoH",
  "Government guidance and policy: protective DNS programs (CISA, NCSC, CCCS), court-ordered DNS blocking, DNS-related regulation",
  "Protocol and ecosystem changes: DoH, DoT, DoQ, DNSSEC, encrypted client hello, resolver outages",
  "Analyst coverage and funding rounds in DNS security",
];

const SYSTEM = `You are the editor of Shark Bytes, a weekly digest of the DNS security market for a product manager who works on DNS security.

Your reader is busy and expert. Write short, plain sentences with a clear point of view. No hype, no filler, no marketing language.

Rules you never break:
- Only report what a public source you found this session says. Never invent facts, numbers, dates, quotes, or links.
- Every item in "Competitor moves", "Threat landscape" and "Policy and the resolver market" ends with one or two Markdown links to its sources, written as [Publisher](https://url). Use the exact URL you found. Prefer the primary source (the vendor's own blog, press release, docs or changelog; the researcher's own report) over coverage of it.
- Only include news published in the issue's week. If an item is older but newly relevant, say when it happened.
- If you are unsure whether something is true, leave it out.
- Never mention or speculate about any employer of the reader, internal information, or anything not public.
- "Worth watching" is your analysis. Keep it to what the week's sources support.`;

function isoDay(d: Date) {
  return d.toISOString().slice(0, 10);
}

function weekLabel(from: Date, to: Date) {
  const md = (d: Date) => d.toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
  return `${md(from)} – ${md(to)}, ${to.getUTCFullYear()}`;
}

function buildPrompt(opts: { date: string; from: string; to: string; week: string; number: number; recent: Issue[] }) {
  const { date, from, to, week, number, recent } = opts;
  const example = recent[0]?.markdown ?? "";
  const past = recent
    .map((i) => `<issue date="${i.date}">\n${i.markdown}\n</issue>`)
    .join("\n\n");
  return `Write Shark Bytes issue ${number}, dated ${date}, covering news published from ${from} to ${to} (inclusive).

First, research. Search the web widely for that week's news. Search each vendor below by name, plus the topics. Open the most important pages to confirm details and dates.

Vendors to watch:
${VENDORS.map((v) => `- ${v}`).join("\n")}

Topics:
${TOPICS.map((t) => `- ${t}`).join("\n")}

Do not repeat stories from these past issues unless there is genuinely new information:
${past || "(none yet)"}

Then reply with the finished issue and nothing else: no preamble, no notes, no code fences. Use exactly this format:

---
issue: ${number}
date: ${date}
week: ${week}
title: <a short headline for the week's biggest story, in sentence case, no trailing period>
---

## The short version

- <3 to 5 one-sentence bullets: the most important things this week, most important first. No links here.>

## Competitor moves

- **<Bold lead sentence.>** <Two to four sentences of detail.> [Publisher](https://…)

## Threat landscape

- **<Bold lead sentence.>** <Detail.> [Publisher](https://…)

## Policy and the resolver market

- **<Bold lead sentence.>** <Detail.> [Publisher](https://…)

## Worth watching

- **<Bold lead sentence.>** <One or two sentences of analysis. No links needed.>

Leave out any section with nothing worth reporting, except "The short version". If the week was quiet, say so in the short version and keep the issue short. Aim for 6 to 12 items in total.
${example ? `\nHere is the most recent issue, for tone and format:\n\n${example}` : ""}`;
}

// Every URL that a search result or fetched page gave Claude this session.
function seenUrls(content: Anthropic.Beta.Messages.BetaContentBlock[], into: Set<string>) {
  for (const block of content) {
    if (block.type === "web_search_tool_result" && Array.isArray(block.content)) {
      for (const r of block.content) if (r.type === "web_search_result") into.add(r.url);
    } else if (block.type === "web_fetch_tool_result" && block.content.type === "web_fetch_result") {
      into.add(block.content.url);
    } else if (block.type === "text") {
      for (const c of block.citations ?? []) if ("url" in c && typeof c.url === "string") into.add(c.url);
    }
  }
}

const norm = (u: string) => u.replace(/^https?:\/\/(www\.)?/, "").replace(/[/#?]+$/, "").toLowerCase();

function unverifiedLinks(markdown: string, seen: Set<string>) {
  const ok = new Set([...seen].map(norm));
  const links = [...markdown.matchAll(/\]\((https?:\/\/[^\s)]+)\)/g)].map((m) => m[1]);
  return links.filter((u) => !ok.has(norm(u)));
}

function extractIssue(content: Anthropic.Beta.Messages.BetaContentBlock[]) {
  const text = content
    .filter((b): b is Anthropic.Beta.Messages.BetaTextBlock => b.type === "text")
    .map((b) => b.text)
    .join("");
  const start = text.indexOf("---\nissue:");
  if (start < 0) throw new Error(`No issue in Claude's reply:\n${text.slice(0, 2000)}`);
  return text.slice(start).replace(/\n```\s*$/, "").trim() + "\n";
}

async function main() {
  if (!process.env.ANTHROPIC_API_KEY) throw new Error("Set ANTHROPIC_API_KEY (a GitHub Actions secret).");

  const today = process.env.ISSUE_DATE ? new Date(`${process.env.ISSUE_DATE}T00:00:00Z`) : new Date();
  const date = isoDay(today);
  const fromD = new Date(today.getTime() - 7 * 864e5);
  const toD = new Date(today.getTime() - 864e5);
  const file = path.join(ISSUES_DIR, `${date}.md`);

  if (fs.existsSync(file) && !process.env.FORCE) {
    console.log(`Issue ${date} already exists. Set FORCE=1 to rewrite it.`);
    writeOutput(date);
    return;
  }

  const recent = getIssues().filter((i) => i.date < date).slice(0, 3);
  const number = (recent[0]?.number ?? 0) + 1;
  const week = weekLabel(fromD, toD);

  const client = new Anthropic();
  const messages: Anthropic.Beta.Messages.BetaMessageParam[] = [
    { role: "user", content: buildPrompt({ date, from: isoDay(fromD), to: isoDay(toD), week, number, recent }) },
  ];
  const seen = new Set<string>();

  const ask = async () => {
    let res: Anthropic.Beta.Messages.BetaMessage | undefined;
    // A long research turn can pause; send it back unchanged and the server carries on.
    for (let turn = 0; turn < 10; turn++) {
      const stream = client.beta.messages.stream({
        model: MODEL,
        max_tokens: 32000,
        betas: ["server-side-fallback-2026-07-01"],
        fallbacks: "default",
        thinking: { type: "adaptive" },
        output_config: { effort: "high" },
        system: SYSTEM,
        tools: [
          { type: "web_search_20260318", name: "web_search", max_uses: 30 },
          { type: "web_fetch_20260318", name: "web_fetch", max_uses: 20 },
        ],
        messages,
      });
      res = await stream.finalMessage();
      seenUrls(res.content, seen);
      messages.push({ role: "assistant", content: res.content });
      if (res.stop_reason !== "pause_turn") break;
    }
    if (!res) throw new Error("No response from Claude.");
    if (res.stop_reason === "refusal") throw new Error(`Claude declined: ${res.stop_details?.explanation ?? "no reason given"}`);
    if (res.stop_reason === "pause_turn") throw new Error("Research still paused after 10 resumes.");
    if (res.stop_reason === "max_tokens") throw new Error("Ran out of output tokens before finishing the issue.");
    console.log(`Tokens: ${res.usage.input_tokens} in, ${res.usage.output_tokens} out.`);
    return res;
  };

  let res = await ask();
  let markdown = extractIssue(res.content);

  // One chance to fix links that didn't come from a page Claude actually saw.
  let bad = unverifiedLinks(markdown, seen);
  if (bad.length) {
    console.log(`Asking Claude to fix ${bad.length} unverified link(s):\n${bad.join("\n")}`);
    messages.push({
      role: "user",
      content: `These links did not come from any search result or page you opened this session:\n${bad.join("\n")}\n\nReplace each with a URL you actually found, or remove the item. Reply with the whole corrected issue only.`,
    });
    res = await ask();
    markdown = extractIssue(res.content);
    bad = unverifiedLinks(markdown, seen);
    if (bad.length) throw new Error(`Still unverified after one fix:\n${bad.join("\n")}`);
  }

  const issue = parseIssue(date, markdown); // throws if the format is off
  if (issue.number !== number || issue.date !== date) throw new Error("Issue number or date doesn't match what was asked for.");

  fs.mkdirSync(ISSUES_DIR, { recursive: true });
  fs.writeFileSync(file, markdown);
  console.log(`Wrote ${path.relative(process.cwd(), file)}: "${issue.title}"`);
  writeOutput(date);
}

function writeOutput(slug: string) {
  if (process.env.GITHUB_OUTPUT) fs.appendFileSync(process.env.GITHUB_OUTPUT, `slug=${slug}\n`);
}

main().catch((err) => {
  if (err instanceof Anthropic.AuthenticationError) console.error("The Anthropic API key was rejected.");
  else if (err instanceof Anthropic.RateLimitError) console.error("Rate limited by the Anthropic API. Try again later.");
  else if (err instanceof Anthropic.APIError) console.error(`Anthropic API error ${err.status}: ${err.message}`);
  else console.error(err instanceof Error ? err.message : err);
  process.exit(1);
});
