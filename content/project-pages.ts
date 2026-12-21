// Project pages. Each one lives at /projects/<slug>.
// (Shark Bytes, project 002, has its own pages at /shark-bytes.)
// Write your own words in place of each [bracketed] placeholder.
// A page with any [bracketed] text left stays off the site: no page, no homepage link, not in
// the sitemap. It goes live by itself once every placeholder is replaced.

export type PageSection = {
  label: string;
  body: string;
};

export type ProjectPage = {
  slug: string;
  no: string; // matches the project's number on the homepage
  title: string;
  dek: string; // one line under the title
  meta: { label: string; value: string }[];
  sections: PageSection[];
};

const allPages: ProjectPage[] = [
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
      { label: "Why I built it", body: "[Why you started Keel, and what you were paying for before.]" },
      { label: "What it does", body: "[Money, calendar, training, reading, travel, to-dos and snow days. A line or two on each.]" },
      { label: "How it works", body: "[How Claude runs it, and what MCP makes possible.]" },
      { label: "What I've learned", body: "[What building for an audience of one has taught you about product.]" },
      { label: "What's next", body: "[The open-source version, and when people can try it.]" },
    ],
  },
];

const isDraft = (p: ProjectPage) =>
  [p.dek, ...p.meta.map((m) => m.value), ...p.sections.map((s) => s.body)].some((t) => /^\[.*\]$/.test(t.trim()));

// Only finished pages.
export const projectPages = allPages.filter((p) => !isDraft(p));

// The link to a project's page, or nothing while it is still a draft.
export const projectHref = (slug: string) => (getProjectPage(slug) ? `/projects/${slug}` : undefined);

export const getProjectPage = (slug: string) => projectPages.find((p) => p.slug === slug);
