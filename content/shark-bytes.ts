// Copy for the Shark Bytes pages. Editions are in content/shark-bytes/topics.json,
// issues in content/shark-bytes/<edition>/YYYY-MM-DD.md.

export const sharkBytes = {
  name: "Shark Bytes",
  no: "002", // matches the project's number on the homepage
  dek: "A weekly read on the network security market, one edition per area. Who shipped what, what attackers are doing, and what it means.",
  shareImage: { url: "/og/shark-bytes.png", width: 1200, height: 630, alt: "Shark Bytes. A weekly read on the network security market." },
  disclaimer: "An independent side project. Not affiliated with, sponsored by or written for any employer, and separate from my day job. Built only from public sources.",
  meta: [
    { label: "Cadence", value: "Weekly, Wednesdays" },
    { label: "Editions", value: "Pick the ones you follow" },
  ],
  about: [
    {
      label: "Why editions",
      body: "Security is a market of a dozen smaller markets: DNS, web filtering, sandboxing, IPS, DLP and more. Each moves on its own. Pick the ones you work on and skip the rest.",
    },
    {
      label: "How it's made",
      body: "Every Wednesday morning, Claude searches the past week's public news, vendor blogs and threat research, then drafts one issue per edition. Every news item links to its public source, and nothing comes from anywhere else.",
    },
  ],
};
