// Essays. Each one lives at /writing/<slug> and is linked from "Currently thinking about".
// Paragraphs are plain strings; a section starts with a heading.

export type Essay = {
  slug: string;
  no: string;
  title: string; // matches a topic in content/writing.ts so the topic links here
  dek: string;
  date: string; // YYYY-MM-DD
  sections: { heading?: string; paras: string[] }[];
};

export const essays: Essay[] = [
  {
    slug: "ai-native",
    no: "4.1",
    title: "What “AI-native” actually means",
    dek: "Not a feature. A different answer to the oldest question in software: who does the work?",
    date: "2026-12-21",
    sections: [
      {
        paras: [
          "Every new medium starts by imitating the one before it. The first films were plays with a camera pointed at the stage. The first websites were brochures. The first mobile apps were websites, shrunk.",
          "Most of what gets called an AI product today is the same move. Take the old product, add a chat box, call it a copilot. That isn't AI-native. It's AI-added. The camera is still pointed at the stage.",
        ],
      },
      {
        heading: "A simple test",
        paras: [
          "Take the model out. If what's left is still the product, minus one button, the AI was a feature. If nothing is left, the product was built on it. That second kind is what AI-native means.",
          "It sounds like a technical distinction. It isn't. It's a decision about who does the work.",
        ],
      },
      {
        heading: "From tools to labor",
        paras: [
          "For fifty years, software has been a tool. It waits. A person opens it, clicks, types, decides, and the software holds the result. Every screen we've ever designed assumes a human doing the work.",
          "AI-native software does the work and asks the person to judge it. The screen stops being a panel of controls and becomes a place to review, correct and approve. The unit of value moves from features to outcomes. You don't buy a better hammer. You buy the house getting built.",
          "That changes everything downstream. Pricing, because you're selling work, not seats. Onboarding, because the product has to learn the customer, not the other way around. Even the org chart, because the customer's team gets rebuilt around what the software now does.",
        ],
      },
      {
        heading: "What changes for the people building it",
        paras: [
          "A spec used to describe screens. Now it describes behavior: what good looks like, what's never acceptable, when to stop and ask.",
          "Quality used to be a list of bugs. Now it's a distribution. The product is right most of the time, and the job is to know how often, on what, and what happens on the bad days. Evaluation stops being a QA step and becomes part of the product.",
          "And trust becomes the whole game. A model earns it one correct decision at a time and can lose it in one confident wrong answer. Building AI-native means designing for the moment it's wrong as carefully as the moment it's right.",
        ],
      },
      {
        heading: "What doesn't change",
        paras: [
          "The customer.",
          "A model can write the code, draft the email and answer the ticket. It can't tell you which problem is worth solving, or for whom, or why they'll care. When building gets cheap, understanding gets expensive. The bottleneck moves from making the thing to knowing what the thing should be.",
          "That's the part I find hopeful. The work that's left is the most human part of the work.",
        ],
      },
      {
        heading: "The better question",
        paras: [
          "The common question is: where can we add AI?",
          "The better one is: if intelligence were cheap and everywhere, what would we build from scratch?",
          "The companies that answer the second question will be AI-native. Everyone else is still filming plays.",
        ],
      },
    ],
  },
];

export const getEssay = (slug: string) => essays.find((e) => e.slug === slug);
export const essayForTopic = (title: string) => essays.find((e) => e.title === title);
