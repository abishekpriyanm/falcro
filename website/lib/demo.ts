// The "Try it with your business" example: its content and its rules. Plain data and functions, no React.
// Everything here is an invented example and is labelled as one on the page.

export type BusinessId = "shop" | "clinic" | "restaurant" | "school" | "factory";
export type Row = { who: string; what: string; state: string };
export type Business = {
  id: BusinessId;
  label: string;
  exampleName: string;
  search: string;
  kind: string;
  tagline: string;
  post: string;
  items: { name: string; price?: string }[];
  action: string;
  sentLine: string;
  ownerTitle: string;
  rows: Row[];
  counter: { label: string; start: number };
  questions: { q: string; a: string }[];
  words: { website: string; owner: string; waiting: string; caption: string }; // stage 2 heading, stage 3 heading, the line before an order, stage 2 caption
};

// People order from a shop, but book a visit at a clinic or a school.
const ordering: Business["words"] = {
  website: "They open your website and order in one tap.",
  owner: "Every order reaches your screen straight away.",
  waiting: "Send an order in step 2 and watch it arrive here.",
  caption: "The kind of website we build. No real order is placed.",
};
const booking: Business["words"] = {
  website: "They open your website and book in one tap.",
  owner: "Every booking reaches your screen straight away.",
  waiting: "Book in step 2 and watch it arrive here.",
  caption: "The kind of website we build. No real booking is made.",
};

export const NAME_MAX = 32;

export const businesses: Business[] = [
  {
    id: "shop",
    label: "Shop",
    exampleName: "Sunrise Stores",
    search: "shops near me",
    kind: "Shop · Open now",
    tagline: "Order online, collect today",
    post: "New arrivals this week",
    items: [
      { name: "Gift box", price: "₹650" },
      { name: "Festival hamper", price: "₹1,200" },
      { name: "Greeting card set", price: "₹180" },
    ],
    action: "Place order",
    sentLine: "Order sent.",
    ownerTitle: "Today's orders",
    rows: [
      { who: "Priya", what: "Festival hamper", state: "Packed" },
      { who: "Karthik", what: "Gift box", state: "Packing" },
      { who: "Meena", what: "Greeting card set", state: "Paid" },
    ],
    counter: { label: "Items in stock", start: 12 },
    questions: [
      { q: "Are you open on Sunday?", a: "Yes, from 10 am to 8 pm. Would you like to place an order for pickup?" },
      { q: "Do you deliver?", a: "Yes, within the city. Share your area and I will check the delivery day." },
    ],
    words: ordering,
  },
  {
    id: "clinic",
    label: "Clinic",
    exampleName: "Sunrise Clinic",
    search: "clinic near me",
    kind: "Clinic · Open now",
    tagline: "Book a visit without the phone queue",
    post: "Evening visits now open till 8 pm",
    items: [{ name: "General visit" }, { name: "Follow-up" }, { name: "Health check" }],
    action: "Book visit",
    sentLine: "Visit booked.",
    ownerTitle: "Today's appointments",
    rows: [
      { who: "Priya", what: "Follow-up", state: "Arrived" },
      { who: "Karthik", what: "General visit", state: "11:30" },
      { who: "Meena", what: "Health check", state: "12:00" },
    ],
    counter: { label: "Open slots today", start: 6 },
    questions: [
      { q: "What time do you open?", a: "We open at 9 am, Monday to Saturday. Would you like to book a visit?" },
      { q: "Can I change my booking?", a: "Yes. Tell me the day that suits you and I will show the open times." },
    ],
    words: booking,
  },
  {
    id: "restaurant",
    label: "Restaurant",
    exampleName: "Sunrise Kitchen",
    search: "dinner near me",
    kind: "Restaurant · Open now",
    tagline: "Order dinner in a few taps",
    post: "Tonight: family meal for four",
    items: [
      { name: "Family meal", price: "₹850" },
      { name: "Veg thali", price: "₹180" },
      { name: "Biryani", price: "₹260" },
    ],
    action: "Place order",
    sentLine: "Order sent.",
    ownerTitle: "Orders in the kitchen",
    rows: [
      { who: "Priya", what: "Biryani", state: "Ready" },
      { who: "Karthik", what: "Veg thali", state: "Cooking" },
      { who: "Meena", what: "Family meal", state: "Cooking" },
    ],
    counter: { label: "Meals left tonight", start: 24 },
    questions: [
      { q: "Do you have a table for six?", a: "Yes, at 8 pm or 9 pm tonight. Which one should I hold for you?" },
      { q: "How late do you deliver?", a: "We take delivery orders until 10:30 pm every day." },
    ],
    words: ordering,
  },
  {
    id: "school",
    label: "School",
    exampleName: "Sunrise School",
    search: "schools near me",
    kind: "School · Admissions open",
    tagline: "Come and see the school for yourself",
    post: "Open day this Saturday",
    items: [{ name: "Campus visit" }, { name: "Kindergarten visit" }, { name: "Meet the principal" }],
    action: "Book visit",
    sentLine: "Visit booked.",
    ownerTitle: "Visits booked",
    rows: [
      { who: "Priya", what: "Campus visit", state: "Confirmed" },
      { who: "Karthik", what: "Kindergarten visit", state: "Confirmed" },
      { who: "Meena", what: "Meet the principal", state: "Friday" },
    ],
    counter: { label: "Visit slots this week", start: 8 },
    questions: [
      { q: "When do admissions close?", a: "Forms are open until the end of the month. Shall I book a campus visit for you?" },
      { q: "Is there a school bus?", a: "Yes. Share your area and I will check the nearest stop." },
    ],
    words: booking,
  },
  {
    id: "factory",
    label: "Factory",
    exampleName: "Sunrise Works",
    search: "manufacturers near me",
    kind: "Factory · Taking orders",
    tagline: "Made to your order",
    post: "Now taking new orders",
    items: [{ name: "500 boxes" }, { name: "1,000 boxes" }, { name: "Custom size" }],
    action: "Request order",
    sentLine: "Request sent.",
    ownerTitle: "Orders this week",
    rows: [
      { who: "Priya Traders", what: "1,000 boxes", state: "Dispatched" },
      { who: "Karthik Foods", what: "500 boxes", state: "Printing" },
      { who: "Meena Exports", what: "Custom size", state: "Planned" },
    ],
    counter: { label: "Production slots free this week", start: 9 },
    questions: [
      { q: "What is the smallest order?", a: "500 boxes for standard sizes. Tell me the size you need and I will start a quote." },
      { q: "Where is my order?", a: "Share your order number and I will show you its stage." },
    ],
    words: ordering,
  },
];

export type Phase = "idle" | "sent" | "arrived";
export type DemoState = { typed: string; businessId: BusinessId; item: number; phase: Phase; question: number };
export type DemoAction =
  | { type: "name"; value: string }
  | { type: "business"; id: BusinessId }
  | { type: "item"; index: number }
  | { type: "send" }
  | { type: "arrive" }
  | { type: "reset" }
  | { type: "ask"; index: number };

export const initialDemo: DemoState = { typed: "", businessId: "shop", item: 0, phase: "idle", question: 0 };

export function demoReducer(s: DemoState, a: DemoAction): DemoState {
  switch (a.type) {
    case "name":
      return { ...s, typed: a.value.slice(0, NAME_MAX) };
    case "business":
      // a new type starts its own example; only the typed name carries over
      return a.id === s.businessId ? s : { ...initialDemo, typed: s.typed, businessId: a.id };
    case "item":
      return s.phase === "idle" ? { ...s, item: a.index } : s;
    case "send":
      return s.phase === "idle" ? { ...s, phase: "sent" } : s;
    case "arrive":
      return s.phase === "sent" ? { ...s, phase: "arrived" } : s;
    case "reset":
      return { ...s, phase: "idle" };
    case "ask":
      return { ...s, question: a.index };
  }
}

export const businessOf = (s: DemoState) => businesses.find((b) => b.id === s.businessId)!;
export const typedName = (s: DemoState) => s.typed.trim();
export const shownName = (s: DemoState) => typedName(s) || businessOf(s).exampleName;
export const counterOf = (s: DemoState) => businessOf(s).counter.start - (s.phase === "arrived" ? 1 : 0);
export function rowsOf(s: DemoState): Row[] {
  const b = businessOf(s);
  return s.phase === "arrived" ? [{ who: "You", what: b.items[s.item].name, state: "New" }, ...b.rows] : b.rows;
}
export const initials = (name: string) =>
  name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => Array.from(w)[0].toUpperCase()).join("");
