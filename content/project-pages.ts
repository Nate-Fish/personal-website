// Project pages. Each one lives at /projects/<slug>.
// Write your own words in place of each [bracketed] placeholder.
// A section with `placeholder: true` is shown greyed out until you fill it in.

export type PageSection = {
  label: string;
  body: string;
  placeholder?: boolean;
};

export type ProjectPage = {
  slug: string;
  no: string; // matches the project's number on the homepage
  title: string;
  dek: string; // one line under the title
  meta: { label: string; value: string }[];
  sections: PageSection[];
};

export const projectPages: ProjectPage[] = [
  {
    slug: "keel",
    no: "003",
    title: "Keel",
    dek: "My life, run like a product.",
    meta: [
      { label: "Status", value: "Open source soon" },
      { label: "Built with", value: "AI · MCP · Personal software" },
      { label: "Started", value: "[Month, year]" },
    ],
    sections: [
      { label: "Why I built it", body: "[Why you started Keel, and what you were paying for before.]", placeholder: true },
      { label: "What it does", body: "[Money, calendar, training, reading, travel, to-dos and snow days. A line or two on each.]", placeholder: true },
      { label: "How it works", body: "[How Claude runs it, and what MCP makes possible.]", placeholder: true },
      { label: "What I've learned", body: "[What building for an audience of one has taught you about product.]", placeholder: true },
      { label: "What's next", body: "[The open-source version, and when people can try it.]", placeholder: true },
    ],
  },
  {
    slug: "newsletter",
    no: "002",
    title: "A weekly cybersecurity newsletter",
    dek: "Who's winning the cybersecurity market, who's losing, and why.",
    meta: [
      { label: "Status", value: "Building" },
      { label: "Cadence", value: "Weekly" },
      { label: "Topics", value: "Security · Writing" },
    ],
    sections: [
      { label: "Why I write it", body: "[Why the competitive landscape in security is worth a weekly read.]", placeholder: true },
      { label: "What each issue covers", body: "[The format of an issue: the moves, the numbers, your take.]", placeholder: true },
      { label: "Recent issues", body: "[Links to past issues will go here.]", placeholder: true },
      { label: "Subscribe", body: "[Where to sign up.]", placeholder: true },
    ],
  },
];

export const getProjectPage = (slug: string) => projectPages.find((p) => p.slug === slug);
