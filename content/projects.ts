export type Project = {
  no: string;
  title: string;
  line: string;
  tags: string;
  status: string;
  active?: boolean; // shows the status dot in the accent colour
  preview: "keel" | "newsletter" | "site";
  note: string;
  href?: string; // its own page, if it has one
};

export const projectsIntro = {
  heading: "Things I'm building on nights and weekends. Some will ship. All of them teach me something.",
  note: "(5) Hover an entry to preview it. Click through for the full story.",
};

export const projects: Project[] = [
  {
    no: "003",
    title: "Keel",
    line: "My life, run like a product. Instead of paying for a dozen SaaS apps, I'm building them all in house: money, calendar, training, reading, travel, to-dos and snow days in one app, with Claude as the operator.",
    tags: "AI · MCP · Personal software",
    status: "Open source soon",
    active: true,
    preview: "keel",
    href: "/projects/keel",
    note: "Built for an audience of one. An open-source version is next. It also feeds the snow stats further down this page.",
  },
  {
    no: "002",
    title: "A weekly cybersecurity newsletter",
    line: "A weekly read on who's winning the cybersecurity market, who's losing, and why.",
    tags: "Security · Writing",
    status: "Building",
    preview: "newsletter",
    href: "/projects/newsletter",
    note: "Security is a market where the product is invisible until it fails. This is my attempt to make the competition visible, once a week.",
  },
  {
    no: "001",
    title: "This website",
    line: "A personal site built like an annotated notebook, in public.",
    tags: "Design · Next.js",
    status: "Building",
    preview: "site",
    note: "Started December 2026. Process notes on the parse tree, the type and the motion will live here.",
  },
];
