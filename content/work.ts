export type Link = { label: string; href: string };

export type Role = {
  no: string;
  name: string;
  meta: string[];
  problem: string;
  did: string;
  learned?: string; // leave empty to hide the column until you write it
  links?: Link[];
  feature?: "panw";
};

export const workIntro = {
  heading: "Products I've built, and what each one taught me.",
  note: "(3) Select a row to open it.",
  earlier: "Earlier: software engineering and Salesforce internships at Ciena, 2021 and 2022.",
};

export const roles: Role[] = [
  {
    no: "/01",
    name: "Palo Alto Networks",
    meta: ["Product Manager", "Santa Clara", "2025 – Now"],
    problem:
      "Most cyberattacks start with DNS, and for teams running on AWS it is often a blind spot. Phishing links, malware and command-and-control traffic move through it without anyone watching.",
    did:
      "I am a product manager in Cloud-Delivered Security Services, working on Advanced DNS Security for Amazon Route 53 Resolver DNS Firewall: bringing our DNS threat protection natively into AWS.",
    learned: "",
    feature: "panw",
  },
  {
    no: "/02",
    name: "Rilla",
    meta: ["Head of Support & IT", "Account Manager", "Joined at Series A · 2024 – 2025"],
    problem:
      "Rilla builds speech analytics AI for in-person sales teams. I joined at Series A, before its Series B from Google Ventures; Bessemer Venture Partners is also an investor. I already knew how to build. I came to learn how to sell, and how a startup really runs.",
    did:
      "As an Account Manager I closed new business, upsold and onboarded customers, cold called, and spoke on stage at conferences. Then, as the first support hire, I combined product and engineering with what I knew about our customers to build support from the ground up: the workflows, the training, and fixes made directly in the production database.",
    learned: "",
    links: [
      { label: "rilla.com", href: "https://www.rilla.com/" },
      { label: "Rilla in BBC News", href: "https://www.bbc.com/news/articles/cvgn2k285ypo" },
    ],
  },
  {
    no: "/03",
    name: "Apple",
    meta: ["Product Manager intern", "Cupertino", "2023"],
    problem: "Apple sells software to businesses through Claris, its low-code platform for building custom apps.",
    did: "As a product management intern, I built the foundation for AI initiatives in Apple's B2B software org.",
    learned: "",
    links: [{ label: "claris.com", href: "https://www.claris.com/" }],
  },
];

// The Palo Alto Networks feature: launch video and the product.
export const panwFeature = {
  video: {
    source: "Strata by Palo Alto Networks",
    length: "1:00",
    title: "Every cyberattack starts somewhere.",
    rest: "More often than not, it begins with DNS.",
    postUrl: "https://lnkd.in/p/gd7gMpTK",
    embedUrl: "https://www.linkedin.com/embed/feed/update/urn:li:ugcPost:7475253967741124608",
    note: "(4) The launch video for the product I work on.",
  },
  product: {
    name: "Advanced DNS Security for Amazon Route 53 Resolver DNS Firewall",
    body:
      "Palo Alto Networks threat protection for DNS traffic in AWS, across VPCs and hybrid networks, with no new appliances or changes to how the network is built. Sold on AWS Marketplace, pay as you go, with a 30-day free trial.",
    href: "https://aws.amazon.com/marketplace/pp/prodview-lrceyvgks3z6o",
    linkLabel: "See it on AWS Marketplace",
  },
};
