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
  { label: "Services", href: "#services" },
  { label: "How we work", href: "#process" },
  { label: "Why us", href: "#why" },
];

export type Service = {
  id: string;
  name: string;
  headline: string;
  points: string[];
  goodFor: string;
  quoteLabel: string;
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
    quoteLabel: "Request a website quote",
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
    quoteLabel: "Request an app quote",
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
    quoteLabel: "Request a design quote",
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
    quoteLabel: "Request an AI quote",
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
    quoteLabel: "Request an SEO quote",
  },
];

export const steps = [
  { name: "Discuss", body: "You tell us what you need, who it is for and what success looks like." },
  { name: "Plan", body: "We agree the scope, features, timeline and cost in writing before work begins." },
  { name: "Design", body: "You see the look and layout before we build it." },
  { name: "Build", body: "We develop in stages and show you progress along the way." },
  { name: "Test and launch", body: "We check everything, fix issues and take it live." },
  { name: "Support", body: "We stay available after launch for help and updates." },
];

// Projects are left off the site until the team says which ones to show.

export const reasons = [
  { title: "End-to-end delivery", body: "Design, development, AI and search handled together, with one point of contact from first call to launch." },
  { title: "A clear plan first", body: "Scope, features, timeline and cost agreed in writing before any work begins." },
  { title: "Built for your business", body: "Tailored to the way you work, instead of forcing you into a generic tool." },
  { title: "A registered Chennai business", body: "Falcro Groups is a registered MSME (Udyam UDYAM-TN-24-0204175). Call us directly on +91 85310 58742." },
];
