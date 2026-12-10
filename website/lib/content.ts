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
  { label: "How We Work", href: "#process" },
  { label: "Why Falcro Groups", href: "#why" },
];

export type Service = {
  id: string;
  name: string;
  headline: string;
  points: string[];
  goodFor: string;
  quoteLabel: string;
  // the service's chapter in the page's story: where it helps along a customer's path to a business
  story: { stage: string; title: string; body: string; goodFor: string };
};

// The page tells the story in this order: a customer finds the business, trusts it, gets in touch, orders, and the
// owner runs it. Each service sits at the step where it helps.
export const storyOrder = ["seo", "design", "websites", "apps", "ai"];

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
    story: { stage: "Win the enquiry", title: "They open the website. One tap to call, message or order.", body: "This is the moment a visit becomes an enquiry, or the customer leaves. Your website makes the next step one tap away.", goodFor: "Shops, startups and companies that need a new or better website." },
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
    story: { stage: "Run the business", title: "Orders come in. Stock, bills and staff stay in one place.", body: "As orders grow, notebooks and phone calls stop keeping up. Your customers get an app to order, and you get one system for everything behind the counter.", goodFor: "Founders with an app idea, growing businesses and companies with several departments." },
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
    story: { stage: "Look trusted", title: "They see the name, the board, the post. It feels like a place to trust.", body: "People decide in seconds whether a business looks reliable. When everything they see shares one look, that decision is easy.", goodFor: "New businesses, product launches, festival offers and events." },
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
    story: { stage: "Hand off the repeat work", title: "The same questions answered day and night. The typing done for you.", body: "Customers message at all hours and the paperwork never stops. AI takes the work that repeats, so you and your staff spend the day on customers.", goodFor: "Busy teams that answer the same questions or handle the same paperwork every day." },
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
    story: { stage: "Get found", title: "A customer searches “cake shop near me”. You are the shop they find.", body: "Most customers start on their phone and choose from the first names they see. That list is where your business needs to be.", goodFor: "Local businesses, and any business whose website gets few visitors." },
  },
];

export const steps = [
  { name: "Discuss", short: "Tell us your needs and success goals", body: "You tell us what you need, who it is for and what success looks like." },
  { name: "Plan", short: "Agreed scope, cost and timeline", body: "We agree the scope, features, timeline and cost in writing before work begins." },
  { name: "Design", short: "See the layout before we build", body: "You see the look and layout before we build it." },
  { name: "Build", short: "Developed in stages, with demos", body: "We develop in stages and show you progress along the way." },
  { name: "Test & Launch", short: "Checked, fixed and live", body: "We check everything, fix issues and take it live." },
  { name: "Support", short: "Help and updates after launch", body: "We stay available after launch for help and updates." },
];

// Projects are left off the site until the team says which ones to show.

export const reasons = [
  { title: "End-to-end delivery", body: "Design, build, AI and search, one point of contact" },
  { title: "A clear plan first", body: "Scope, cost and timeline agreed in writing" },
  { title: "Built for your business", body: "Tailored tools, not generic templates" },
  { title: "Fast & knowledgeable", body: "Falcon speed, crow insight" },
];

// the facts strip under the hero: checkable, no counts
export const facts = ["Registered MSME (Udyam)", "Founded 2026 in Chennai", "Fast (Falcon) & Knowledgeable (Crow)", "Support after launch"];
