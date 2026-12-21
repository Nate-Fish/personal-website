// Project pages. Each one lives at /projects/<slug>.
// (Shark Bytes, project 002, has its own pages at /shark-bytes.)
// Write your own words in place of each [bracketed] placeholder.
// A page with any [bracketed] text left stays off the site: no page, no homepage link, not in
// the sitemap. It goes live by itself once every placeholder is replaced.

export type PageSection = {
  label: string;
  body: string;
  items?: { name: string; text: string }[]; // an optional list under the paragraph
  link?: { label: string; href: string }; // an optional link under the paragraph
};

export type PageFigure = { src: string; width: number; height: number; alt: string; caption: string };

export type ProjectPage = {
  slug: string;
  no: string; // matches the project's number on the homepage
  title: string;
  dek: string; // one line under the title
  meta: { label: string; value: string; href?: string }[];
  figures?: PageFigure[]; // screenshots between the title and the text
  sections: PageSection[];
};

const keelRepo = "https://github.com/Nate-Fish/keel-v.1";

const allPages: ProjectPage[] = [
  {
    slug: "keel",
    no: "003",
    title: "Keel",
    dek: "My life, run like a product.",
    meta: [
      { label: "Status", value: "Open source, version 1" },
      { label: "Built with", value: "Next.js · Postgres · Plaid · MCP" },
      { label: "License", value: "MIT" },
      { label: "Code", value: "GitHub ↗", href: keelRepo },
    ],
    figures: [
      {
        src: "/projects/keel-money.webp",
        width: 1800,
        height: 823,
        alt: "Keel's money overview: a net worth chart over six months beside totals for assets, liabilities, cash and investments",
        caption: "Money. The person is fictional and so are the numbers.",
      },
      {
        src: "/projects/keel-travel.webp",
        width: 1800,
        height: 823,
        alt: "Keel's travel page: a globe with trips pinned on it",
        caption: "Travel. Every trip on one globe.",
      },
    ],
    sections: [
      {
        label: "Two versions",
        body: "Keel is my project, and there are two of it. Mine is tailored to me, and I keep changing it. The other is version 1, which is open source. Take it, run it yourself, and change it until it fits you.",
      },
      {
        label: "The idea",
        body: "I could pay for a dozen apps that each know one thing about me. I'd rather have one that knows all of it. Keel puts my money, my calendar and the rest of my life in the same place.",
      },
      {
        label: "What it does",
        body: "Home starts with today: three goals, a to-do list, the next meeting and the day's workout. Everything else is one step away.",
        items: [
          { name: "Money", text: "Net worth, accounts, spending, recurring bills, investments and a long-range plan. It flags what looks off and shows the math. It can read your money. It can never move it." },
          { name: "Calendar", text: "Your events, work meetings, workouts, trips and bills on one calendar, by month, week or day." },
          { name: "Training", text: "Timed gym sessions, with every exercise, set and weight, and your progress over time." },
          { name: "Snow", text: "Days by resort, with runs, vertical and top speed, plus the forecast and weather alerts." },
          { name: "Travel", text: "Trips on a globe, places to stay, eat and see on a map, and a plan for each day." },
          { name: "Reading", text: "The books you've read, the ones you're on, and a goal for the year." },
          { name: "Journal", text: "A private place to write. Claude can't read it unless you say so." },
          { name: "Reviews", text: "On the first Sunday of the month, Keel writes up the month before." },
          { name: "Search", text: "One box for transactions, books and journal entries." },
        ],
      },
      {
        label: "Claude, the operator",
        body: "Keel connects to the Claude app over MCP, so you can just ask. What did I spend on dining last month? When did I last do legs? Move my haircut to Saturday. You choose which sections Claude can see, and you can cut it off at any time. There's also a chat inside Keel that runs on your own API key, with a hard monthly cap on what it can spend.",
      },
      {
        label: "Privacy",
        body: "An app that knows this much about you should answer only to you. You host it, and the data sits in your own database. Bank passwords go to Plaid, never to Keel, and the access tokens are encrypted. The hosting setup it ships with keeps the app off the public internet and encrypts a backup every night.",
      },
      {
        label: "Try it",
        body: "You don't need a bank account or an API key to look around. Start it up, make a login, press Dummy data, and every section fills in with a fictional person's life. The code, the setup guide and the list of known limitations are all on GitHub.",
        link: { label: "Get Keel on GitHub ↗", href: keelRepo },
      },
    ],
  },
];

const isDraft = (p: ProjectPage) =>
  [p.dek, ...p.meta.map((m) => m.value), ...p.sections.flatMap((s) => [s.body, ...(s.items ?? []).map((i) => i.text)])].some((t) => /^\[.*\]$/.test(t.trim()));

// Only finished pages.
export const projectPages = allPages.filter((p) => !isDraft(p));

// The link to a project's page, or nothing while it is still a draft.
export const projectHref = (slug: string) => (getProjectPage(slug) ? `/projects/${slug}` : undefined);

export const getProjectPage = (slug: string) => projectPages.find((p) => p.slug === slug);
