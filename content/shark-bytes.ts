// Copy for the Shark Bytes pages. Issues themselves live in content/shark-bytes/*.md.

export const sharkBytes = {
  name: "Shark Bytes",
  no: "002", // matches the project's number on the homepage
  dek: "A weekly read on the DNS security market. Who shipped what, what attackers are doing with DNS, and what it means.",
  shareImage: { url: "/og/shark-bytes.png", width: 1200, height: 630, alt: "Shark Bytes. A weekly read on the DNS security market." },
  disclaimer: "Personal project. Views are mine, not my employer's.",
  meta: [
    { label: "Cadence", value: "Weekly, Mondays" },
    { label: "Focus", value: "DNS security" },
    { label: "Next", value: "More of security" },
  ],
  about: [
    {
      label: "Why DNS",
      body: "Almost every attack touches DNS before it does anything else. It is also one of the most crowded and least watched corners of the security market. Small moves add up fast.",
    },
    {
      label: "How it's made",
      body: "Every Monday, Claude searches the past week's public news, vendor blogs and threat research, then drafts the issue. Every news item links to its public source, and nothing comes from anywhere else.",
    },
  ],
};
