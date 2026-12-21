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
  earlier: "Before all this: software engineering and Salesforce internships at Ciena, 2021 and 2022.",
};

export const roles: Role[] = [
  {
    no: "/01",
    name: "Palo Alto Networks",
    meta: ["Product Manager", "Santa Clara", "2025 – Now"],
    problem:
      "Most cyberattacks start with a DNS lookup. It's the one layer every network depends on and few teams inspect, which is exactly why attackers like it. Phishing, malware and command-and-control traffic all pass through it.",
    did:
      "I'm a product manager in Cloud-Delivered Security Services, on Advanced DNS Security for Amazon Route 53 Resolver DNS Firewall. The job: make Palo Alto Networks' DNS threat protection native to AWS, so turning it on is a setting, not a project.",
    learned: "",
    feature: "panw",
  },
  {
    no: "/02",
    name: "Rilla",
    meta: ["Head of Support & IT", "Account Manager", "Joined at Series A · 2024 – 2025"],
    problem:
      "Rilla builds speech analytics AI for in-person sales teams: game film, but for sales conversations. I joined at Series A, before the Series B from Google Ventures; Bessemer Venture Partners is also an investor. I didn't join to build. I joined to learn how a startup actually makes money.",
    did:
      "As an Account Manager I closed new business, upsold and onboarded customers, cold called, and spoke on stage at conferences. Then I built support from nothing: the workflows, the training, and fixes made straight in the production database.",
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
    problem: "Claris is Apple's low-code platform for businesses: software that lets people who don't write code build the apps they need.",
    did: "As a product management intern, I built the foundation for AI initiatives in Apple's B2B software org. It was my first look at how a very large company decides what to build next.",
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
