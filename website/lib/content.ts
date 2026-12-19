// All site copy lives here, so it can be edited without touching layout code.
// Source of truth for the wording: ../docs/services.md
// Lines marked CLIENT need a real value from the Falcro team before launch.

// CLIENT: set NEXT_PUBLIC_SITE_URL at build time (or update the fallback below) to the live production domain.
export const DEFAULT_SITE_URL = "https://falcrogroups.in";

export function resolveSiteUrl(raw = process.env.NEXT_PUBLIC_SITE_URL): string {
  const trimmed = raw?.trim().replace(/\/+$/, "");
  if (!trimmed) return DEFAULT_SITE_URL;
  const withScheme = /^[a-z][a-z0-9+.-]*:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  try {
    const parsed = new URL(withScheme);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") return DEFAULT_SITE_URL;
    const path = parsed.pathname.replace(/\/+$/, "");
    return `${parsed.origin}${path === "/" ? "" : path}`;
  } catch {
    return DEFAULT_SITE_URL;
  }
}

export const siteUrl = resolveSiteUrl();

export const QUOTE = "Get Quote";

export const company = {
  name: "Falcro Groups",
  // Printed as written; the tel: link strips the spaces. Empty hides every phone row.
  phone: "+91 97861 29825",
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
  web3formsKey: "c667186b-c67d-4115-ba95-3792111c8ea4",
  city: "Chennai",
  country: "India",
};

export const nav = [
  { label: "Work", href: "#work" },
  { label: "Live example", href: "#try" },
  { label: "Services", href: "#services" },
  { label: "Why Falcro", href: "#why" },
  { label: "How we work", href: "#process" },
];

export const hero = {
  // one entry per line on wide screens; the last line is set in gold
  headline: [
    "Digital experiences",
    "that attract customers,",
    "simplify operations,",
    "and help your business grow.",
  ],
  text: "We build websites, applications and intelligent software that help businesses attract customers, simplify operations and grow.",
};

// CLIENT: real, finished work only, with the customer's permission. While this is empty the section is not on the page.
// With one or more, it appears after the live example and the hero's second button becomes "Explore our work".
// Each customer lists what was built as separate products. Pictures go in public/work/: "website" and "software"
// 1600 × 1000, "app" a 780 × 1688 phone screen. Never use a customer's live data in a picture: set `sample` when the
// screen shows made-up data. Leave out `link`, `result` or `quote` rather than guess.
export type Product = {
  name: string;
  kind: "website" | "app" | "software";
  image: string; // "/work/name.jpg"
  alt: string;
  body: string;
  link?: string;
  sample?: boolean;
};
export type Project = {
  customer: string;
  about: string;
  products: Product[];
  result?: string;
  quote?: { text: string; name: string; role: string };
};
export const projects: Project[] = [
  {
    // CLIENT: confirm the customer is happy to be named before this goes live.
    customer: "Mighty Kitchen",
    about: "A meal plan website for people living in PGs. Customers pick their building, choose a plan, pay online and skip the days they are away.",
    products: [
      {
        name: "Mighty Kitchen website",
        kind: "website",
        image: "/work/mighty-kitchen-website.jpg",
        alt: "Mighty Kitchen page showing four steps from picking a plan to confirming a meal",
        body: "Meal plans for people living in PGs. They pick their building, choose a plan, pay online and skip the days they are away.",
        link: "https://www.mightykitchen.co.in",
      },
    ],
  },
  {
    // CLIENT: confirm the customer is happy to be named before this goes live.
    customer: "Soul Bowl App",
    about: "A mobile app for Soul Bowl customers to see their plan and the week's menu, confirm or skip a meal, and order something extra.",
    products: [
      {
        name: "Customer app",
        kind: "app",
        image: "/work/soul-bowl-app.jpg",
        alt: "Soul Bowl app home screen with the current plan, the week and today's meals",
        body: "Soul Bowl customers see their plan and the week's menu, confirm or skip a meal, and order something extra.",
        sample: true,
      },
    ],
  },
  {
    // CLIENT: confirm the customer is happy to be named before this goes live.
    customer: "Admin & ERP System",
    about: "Internal business software to run orders, menus, cooking lists, packing, stock, staff, expenses and sales for both meal brands.",
    products: [
      {
        name: "Admin and ERP system",
        kind: "software",
        image: "/work/staff-portal.jpg",
        alt: "Stock screen of the admin system, with items in stock and two running low",
        body: "One place for the team to run both brands: orders, menus, cooking lists, packing, stock, staff, expenses and sales. Each person sees the screens for their own job.",
        sample: true,
      },
    ],
  },
  {
    // CLIENT: confirm the customer is happy to be named before this goes live.
    customer: "Voice of the Wild",
    about: "An environmental initiative in India that brings students and institutions together around climate action.",
    products: [
      {
        name: "Voice of the Wild website",
        kind: "website",
        image: "/work/voice-of-the-wild-website.jpg",
        alt: "Voice of the Wild home page announcing its record for a synchronized climate pledge",
        body: "Visitors follow each campaign, see the photo gallery, meet the team, download brochures and find where to register or join.",
        link: "https://voiceofthewild.org",
      },
    ],
  },
  {
    // CLIENT: confirm the customer is happy to be named before this goes live.
    customer: "Delivery App",
    about: "A mobile app for delivery drivers to see their stops in order, scan each package, get directions and record each delivery.",
    products: [
      {
        name: "Delivery app",
        kind: "app",
        image: "/work/delivery-app.jpg",
        alt: "Delivery app showing a trip with two stops left and buttons to navigate and mark as delivered",
        body: "Drivers see their stops in order, scan each package, get directions and record the delivery.",
        sample: true,
      },
    ],
  },
  {
    // CLIENT: confirm the customer is happy to be named before this goes live.
    customer: "Portfolio",
    about: "A personal website for a professor of human resource management and AI researcher in Chennai.",
    products: [
      {
        name: "Academic profile website",
        kind: "website",
        image: "/work/kk-karthick-website.jpg",
        alt: "Home page of Dr. K. K. Karthick with a portrait and buttons to request a CV or send a speaking invitation",
        body: "Visitors read the profile, research publications and blog, follow the career journey with photos, ask for a CV and send invitations to speak.",
        link: "https://www.karthickkk.in",
      },
    ],
  },
  {
    // CLIENT: confirm the customer is happy to be named before this goes live.
    customer: "Soul Bowl",
    about: "A meal subscription and ordering website where customers choose a meal plan or place a single order, pay online and see their bills.",
    products: [
      {
        name: "Soul Bowl website",
        kind: "website",
        image: "/work/soul-bowl-website.jpg",
        alt: "Soul Bowl home page with buttons to view plans or order now",
        body: "Customers choose a meal plan or place a single order, pay online and see their bills.",
        link: "https://soulbowl.mightykitchen.co.in",
      },
    ],
  },
];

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
  { name: "Plan", body: "We agree what to build and by when." },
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

// CLIENT: who owns the code and domain is left out until the team confirms the answer.
export const faqs = [
  { q: "How much does it cost?", a: "It depends on what you need. We share the scope, timeline and cost in writing before we start." },
  { q: "How long will it take?", a: "It depends on the size of the work. We agree it with you before we start." },
];

export const nextSteps = [
  "We read your request and reply, usually within a working day.",
  "We talk through what you need.",
  "You get the scope, timeline and cost in writing. Then you decide.",
];

// the facts strip under the hero
export const facts = ["Custom-Built", "Clear Pricing", "Post-Launch Support"];
