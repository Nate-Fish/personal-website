// Site-wide facts. Edit here; every section reads from these files.

export const site = {
  name: "Nate Fish",
  url: "https://natefish.com", // TODO: replace with the real domain once it is chosen
  role: "Product manager at Palo Alto Networks",
  description:
    "Nate Fish is a product manager at Palo Alto Networks. He learned to build, then learned to sell, and now puts the two together.",
  linkedin: "https://www.linkedin.com/in/nathaniel-fish/",
  // Hero intro, adapted from the LinkedIn About.
  intro:
    "I learned to build, then learned to sell, and now get paid to do both. Most products don't fail because the code is bad. They fail because nobody understood the customer. This is where I write down what I'm learning, including what I still get wrong.",
  heroNote: "(1) Product manager at Palo Alto Networks. Previously Rilla and Apple.",
  heroHint: "Hover a word to trace its branch.",
};

export const nav = [
  { no: "1.0", label: "About", href: "#about" },
  { no: "2.0", label: "Work", href: "#work" },
  { no: "3.0", label: "Projects", href: "#projects" },
  { no: "4.0", label: "Writing", href: "#writing" },
  { no: "5.0", label: "Beyond", href: "#beyond" },
  { no: "6.0", label: "Contact", href: "#contact" },
];
