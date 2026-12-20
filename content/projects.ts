export type Project = {
  no: string;
  title: string;
  line: string;
  tags: string;
  status: string;
  active?: boolean; // shows the status dot in the accent colour
  preview: "keel" | "newsletter" | "site";
  note: string;
};

export const projectsIntro = {
  heading: "A lab notebook: things I'm building, testing, and occasionally abandoning.",
  note: "(5) Hover or tap an entry to preview it. Add a new one at the top of this list.",
};

export const projects: Project[] = [
  {
    no: "003",
    title: "Keel",
    line: "My personal operating system: money, calendar, training, reading, travel, to-dos and snow days, in one app that Claude can read and act on.",
    tags: "AI · MCP · Personal software",
    status: "Open source soon",
    active: true,
    preview: "keel",
    note: "Built for myself first; an open-source version is next. It also powers the snowboarding stats in Beyond work.",
  },
  {
    no: "002",
    title: "A weekly cybersecurity newsletter",
    line: "The competitive landscape of the cybersecurity market, every week.",
    tags: "Security · Writing",
    status: "Building",
    preview: "newsletter",
    note: "Who is shipping what, who is raising, and what it means, in a short read once a week.",
  },
  {
    no: "001",
    title: "This website",
    line: "A personal site designed as an annotated notebook, built in public.",
    tags: "Design · Next.js",
    status: "Building",
    preview: "site",
    note: "Started December 2026. Process notes on the parse tree, the type and the motion will live here.",
  },
];
