// Site-wide facts. Edit here; every section reads from these files.

export const site = {
  name: "Nate Fish",
  url: "https://nate-fish.com",
  role: "Product manager at Palo Alto Networks",
  description:
    "Nate Fish is a product manager at Palo Alto Networks. He learned to build, then learned to sell, and now puts the two together.",
  linkedin: "https://www.linkedin.com/in/nathaniel-fish/",
  // Hero intro.
  intro:
    "I started by building, learned to sell, and found my place in product. Across every stage, the work comes back to the same thing: understanding the customer deeply and building what matters.",
  heroNote: "(1) Product manager at Palo Alto Networks. Previously Rilla and Apple.",
  heroHint: "Hover a word to trace its branch.",
};

// Shown when the site is shared on LinkedIn, X, iMessage and so on.
export const shareImage = { url: "/og/site.png", width: 1200, height: 630, alt: "Nate Fish. Build it to understand it." };

export const nav = [
  { no: "1.0", label: "About", href: "#about" },
  { no: "2.0", label: "Work", href: "#work" },
  { no: "3.0", label: "Projects", href: "#projects" },
  { no: "4.0", label: "Writing", href: "#writing" },
  { no: "5.0", label: "Beyond", href: "#beyond" },
  { no: "6.0", label: "Contact", href: "#contact" },
];
