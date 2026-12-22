import { projectHref } from "./project-pages";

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
  hoverNote: "Hover an entry to preview it.",
  note: "An arrow means there's more to read.",
};

export const projects: Project[] = [
  {
    no: "003",
    title: "Keel",
    line: "My life, run like a product. Instead of paying for a dozen SaaS apps, I'm building them all in house: money, calendar, training, reading, travel, to-dos and snow days in one app, with Claude as the operator.",
    tags: "AI · MCP · Personal software",
    status: "Open source",
    active: true,
    preview: "keel",
    href: projectHref("keel"), // appears once the page has no [bracketed] text left
    note: "There are two versions: mine, which I keep changing, and version 1, which is open source and yours to run. Mine also feeds the snow stats further down this page.",
  },
  {
    no: "002",
    title: "Shark Bytes",
    line: "A weekly read on the network security market, one edition per area: DNS, web filtering, sandboxing, IPS, DLP and more. Pick the ones you follow. Written with Claude from public sources.",
    tags: "Security · Newsletter · AI",
    status: "Weekly",
    active: true,
    preview: "newsletter",
    href: "/shark-bytes",
    note: "Security is a market where the product is invisible until it fails. This makes the competition visible, once a week. An independent side project, not affiliated with any employer.",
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
