// All site copy lives here, so it can be edited without touching layout code.
// Source of truth for the wording: ../docs/services.md
// Lines marked CLIENT need a real value from the Falcro team before launch.

export const company = {
  name: "Falcro Groups",
  // Printed as written; the tel: link strips the spaces. Empty hides every phone row.
  phone: "+91 85310 58742",
  // Receives quote requests.
  email: "falcrogroups@gmail.com",
  // MSME registration under the Government of India's Udyam portal.
  udyam: "UDYAM-TN-24-0204175",
  founded: 2026,
  // CLIENT: the two co-founders, e.g. { name: "…", role: "Co-founder, design and build", linkedin: "https://…" }.
  // Empty hides the founders row on the page.
  founders: [] as { name: string; role: string; linkedin?: string }[],
  // CLIENT: a form service URL (Formspree, Getform, your own API). When set, the quote form posts there and shows
  // its sent line; while empty the form opens the visitor's mail app addressed to the email above.
  formEndpoint: "",
  // CLIENT: a Web3Forms access key (free at web3forms.com). When set, the quote form sends through Web3Forms and
  // formEndpoint is not needed.
  web3formsKey: "",
  city: "Chennai",
  country: "India",
};

export const nav = [
  { label: "Live example", href: "#try" },
  { label: "Services", href: "#services" },
  { label: "Why Falcro", href: "#why" },
  { label: "How we work", href: "#process" },
];

export const hero = {
  // one entry per line on wide screens; the last line is set in gold
  headline: ["Your business", "deserves better", "digital experiences."],
  text: "We build websites, applications and intelligent software that help businesses attract customers, simplify operations and grow.",
};

// CLIENT: real, finished projects only, with the customer's permission. Put the screenshot in public/work/ (1600 × 1000).
// While this is empty the section is not on the page. With one or more, it appears after the live example and the
// hero's second button becomes "Explore our work". Leave out `result`, `link` or `quote` rather than guess.
export type Project = {
  title: string;
  image: string; // "/work/name.jpg"
  problem: string;
  solution: string;
  result?: string;
  link?: string;
  quote?: { text: string; name: string; role: string };
};
export const projects: Project[] = [];

export type Service = {
  id: string;
  name: string;
  headline: string;
  points: string[];
  goodFor: string;
};

export const services: Service[] = [
  {
    id: "websites",
    name: "Websites",
    headline: "A website that brings customers to you.",
    points: [
      "Looks good on every phone and computer.",
      "Customers can call, WhatsApp or send an enquiry in one tap.",
      "An easy control page, so you change prices, photos and offers yourself, with no tech skills needed.",
    ],
    goodFor: "Shops, startups and companies that need a new or better website.",
  },
  {
    id: "apps",
    name: "Apps and business software",
    headline: "Apps for your customers. Software to run your business.",
    points: [
      "A phone app for your customers to book, order or track.",
      "One system for your sales, stock, billing, staff and reports.",
      "No more notebooks and scattered Excel files.",
      "An easy control page to manage it all yourself.",
    ],
    goodFor: "Founders with an app idea, growing businesses and companies with several departments.",
  },
  {
    id: "ai",
    name: "AI for your business",
    headline: "Let AI handle the repeat work.",
    points: [
      "A chat assistant on your website or WhatsApp that answers customers and takes enquiries day and night.",
      "Bills, forms and data entry done automatically, so your staff stop typing the same thing every day.",
      "Simple answers from your own data: what is selling, what is running low, what to reorder.",
    ],
    goodFor: "Busy teams that answer the same questions or handle the same paperwork every day.",
  },
  {
    id: "design",
    name: "Design and branding",
    headline: "Look professional everywhere people see you.",
    points: [
      "Logo and visiting cards.",
      "Posters, banners and social media posts.",
      "One consistent look, so people recognise and trust you.",
    ],
    goodFor: "New businesses, product launches, festival offers and events.",
  },
  {
    id: "seo",
    name: "SEO optimization",
    headline: "Show up when nearby customers search.",
    points: [
      "Your business listed on maps and local search, set up and improved.",
      "Technical fixes so search engines can find, read and rank your site.",
      "Pages written around what your customers search for.",
      "A simple monthly report: how many people found you, called or clicked.",
    ],
    goodFor: "Local businesses, and any business whose website gets few visitors.",
  },
];

export const steps = [
  { name: "Discuss", body: "You tell us what you need, who it is for and what success looks like." },
  { name: "Plan", body: "We agree the scope, features, timeline and cost in writing before work begins." },
  { name: "Design", body: "You see the look and layout before we build it." },
  { name: "Build", body: "We develop in stages and show you progress along the way." },
  { name: "Test & launch", body: "We check everything, fix issues and take it live." },
  { name: "Support", body: "We stay available after launch for help and updates." },
];

// How the services work together, with one bakery as the running example. Plain example content, labelled on the page.
export const growth: { stage: string; body: string; example: string; picture: { label: string; value: string }; services: string[] }[] = [
  {
    stage: "Get discovered",
    body: "Help customers find and recognise the business.",
    example: "Someone nearby searches for a cake shop. The bakery is on the map, and its board, cards and posts share one look.",
    picture: { label: "cake shop near me", value: "Sunrise Bakery" },
    services: ["seo", "design"],
  },
  {
    stage: "Convert visitors",
    body: "Turn interest into enquiries, bookings and sales.",
    example: "They open the website, see the cakes and prices, and order one in a tap, at any hour.",
    picture: { label: "Black forest, 1 kg", value: "Order sent" },
    services: ["websites", "apps"],
  },
  {
    stage: "Scale operations",
    body: "Use software and automation to cut manual work.",
    example: "Orders, stock and bills sit in one system. Questions that come after closing time still get an answer.",
    picture: { label: "Butter, 2 kg left", value: "Time to reorder" },
    services: ["apps", "ai"],
  },
];

// Only what docs/services.md already promises. Add to this list once the team confirms more.
export const reasons = [
  { title: "Cost in writing first", body: "You agree the scope, timeline and cost before any work begins." },
  { title: "See it before we build it", body: "You see the look and layout first, while changes are still easy." },
  { title: "Change it yourself", body: "Update prices, photos and offers from an easy control page." },
  { title: "Help after launch", body: "We stay available for help and updates once you are live." },
];

// CLIENT: who owns the code and domain is left out until the team confirms the answer.
export const faqs = [
  { q: "How much does it cost?", a: "It depends on what you need. Tell us about it and we send the scope, features, timeline and cost in writing. The quote is free." },
  { q: "How long will it take?", a: "That depends on the size of the work. We agree a timeline with you in the plan, before work begins." },
  { q: "Can I update the website myself?", a: "Yes. You get an easy control page to change prices, photos and offers, with no tech skills needed." },
  { q: "What happens after launch?", a: "We stay available for help and updates." },
  { q: "Can I hire you for just one thing?", a: "Yes. Choose one service, or combine several." },
];

export const nextSteps = [
  "We read your request and reply, usually within a working day.",
  "We talk through what you need.",
  "You get the scope, timeline and cost in writing. Then you decide.",
];

// the facts strip under the hero: checkable, no counts
export const facts = ["Registered MSME", "Based in Chennai", "Cost agreed in writing", "Support after launch"];
