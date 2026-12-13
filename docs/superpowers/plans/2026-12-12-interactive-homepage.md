# Interactive homepage: implementation plan

Date: 2026-12-12. Spec: `docs/superpowers/specs/2026-12-12-interactive-homepage-design.md`. Read it first; it holds all wording not repeated here.

**Goal:** a "Try it with your business" section joined by a gold line, then the rest of the approved homepage around it.

**Approach:** the demo's rules and the line's geometry are plain, tested functions. Components only draw them. Phase 1 adds the new section above the existing page and stops for the user's review. Phase 2 replaces the rest.

**Already proven:** the code printed below was run in a scratch copy of the site. 14 tests pass, it type-checks and builds, and in headless Chrome at 375, 390, 768, 1024 and 1440px the order lands, the line crosses no text, nothing scrolls sideways and the form receives the service. The three stage components were placeholders there, so their design is still to be done.

## Rules for every task

- Work in `website/` on branch `dev`. Make one local commit per task. Do not push.
- `website/AGENTS.md` applies: before writing code, read `node_modules/next/dist/docs/app/getting-started/` on client components and metadata.
- Add no packages. Keep the spec's fixed rules: no projects, counts, testimonials, WhatsApp contact, team-size lines or photographs.
- A dev server may already be running on port 3000. Use it; do not stop it.
- Check scripts and screenshots stay in the session's scratch folder, outside the repo.
- Commit messages end with the session's attribution line.

---

# Phase 1: the line and Try it

## Task 1. Demo rules and content

**Files:** create `lib/demo.ts`, `lib/demo.test.ts`; change `package.json`, `tsconfig.json`.

- [ ] In `package.json` scripts add `"test": "node --test \"lib/**/*.test.ts\""`. This needs Node 22.18 or newer (24.16 is installed). Node prints a harmless "typeless package.json" warning.
- [ ] In `tsconfig.json`, after `"noEmit": true,` add `"allowImportingTsExtensions": true,`. Tests import with `.ts`, and Next type-checks them.
- [ ] Write the test file below. Run `npm test`. Expect failure: `demo.ts` not found.
- [ ] Write `lib/demo.ts` below. Run `npm test`. Expect 9 passes.
- [ ] Commit: `feat: add rules and examples for the business demo`.

`lib/demo.test.ts`

```ts
import assert from "node:assert/strict";
import { test } from "node:test";
import { businesses, counterOf, demoReducer, initialDemo, initials, NAME_MAX, rowsOf, shownName, typedName } from "./demo.ts";

test("the example name shows until a real name is typed, and returns when it is cleared", () => {
  assert.equal(shownName(initialDemo), "Sunrise Stores");
  const named = demoReducer(initialDemo, { type: "name", value: "  Anbu Textiles " });
  assert.equal(shownName(named), "Anbu Textiles");
  const blank = demoReducer(named, { type: "name", value: "   " });
  assert.equal(shownName(blank), "Sunrise Stores");
  assert.equal(typedName(blank), "");
});

test("a name is cut at the limit", () => {
  assert.equal(demoReducer(initialDemo, { type: "name", value: "x".repeat(80) }).typed.length, NAME_MAX);
});

test("changing type keeps the name and starts a fresh example", () => {
  let s = demoReducer(initialDemo, { type: "name", value: "Anbu" });
  s = demoReducer(s, { type: "item", index: 2 });
  s = demoReducer(s, { type: "send" });
  s = demoReducer(s, { type: "business", id: "clinic" });
  assert.deepEqual(s, { typed: "Anbu", businessId: "clinic", item: 0, phase: "idle", question: 0 });
});

test("choosing the same type again changes nothing", () => {
  const sent = demoReducer(initialDemo, { type: "send" });
  assert.equal(demoReducer(sent, { type: "business", id: "shop" }), sent);
});

test("an order reaches the owner only when it arrives, and only once", () => {
  const sent = demoReducer(demoReducer(initialDemo, { type: "item", index: 1 }), { type: "send" });
  assert.equal(rowsOf(sent).length, 3);
  assert.equal(counterOf(sent), 12);
  const arrived = demoReducer(sent, { type: "arrive" });
  assert.deepEqual(rowsOf(arrived)[0], { who: "You", what: "Festival hamper", state: "New" });
  assert.equal(counterOf(arrived), 11);
  assert.equal(demoReducer(arrived, { type: "send" }), arrived);
  assert.equal(demoReducer(arrived, { type: "arrive" }), arrived);
});

test("nothing arrives without an order, and the item is fixed once sent", () => {
  assert.equal(demoReducer(initialDemo, { type: "arrive" }), initialDemo);
  const sent = demoReducer(initialDemo, { type: "send" });
  assert.equal(demoReducer(sent, { type: "item", index: 2 }), sent);
});

test("reset puts the counter and the list back", () => {
  let s = demoReducer(demoReducer(initialDemo, { type: "send" }), { type: "arrive" });
  s = demoReducer(s, { type: "reset" });
  assert.equal(counterOf(s), 12);
  assert.equal(rowsOf(s).length, 3);
});

test("every type has a complete example", () => {
  assert.equal(businesses.length, 5);
  for (const b of businesses) {
    assert.equal(b.items.length, 3, b.id);
    assert.equal(b.rows.length, 3, b.id);
    assert.equal(b.questions.length, 2, b.id);
    assert.ok(b.counter.start > 1, b.id);
    assert.ok(b.exampleName.length <= NAME_MAX, b.id);
  }
});

test("initials work for one word, many words and Tamil", () => {
  assert.equal(initials("Anbu"), "A");
  assert.equal(initials("sunrise stores and sons"), "SS");
  assert.equal(initials("அன்பு"), "அ");
});
```

`lib/demo.ts`

```ts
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
};

export const NAME_MAX = 32;

export const businesses: Business[] = [
  {
    id: "shop",
    label: "Shop",
    exampleName: "Sunrise Stores",
    search: "gift shop near me",
    kind: "Gift shop · Open now",
    tagline: "Gifts packed the same day",
    post: "New this week: festival hampers",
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
    counter: { label: "Items ready to pack", start: 12 },
    questions: [
      { q: "Are you open on Sunday?", a: "Yes, from 10 am to 8 pm. Would you like to place an order for pickup?" },
      { q: "Do you deliver?", a: "Yes, within the city. Share your area and I will check the delivery day." },
    ],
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
  },
  {
    id: "factory",
    label: "Factory",
    exampleName: "Sunrise Works",
    search: "packaging supplier near me",
    kind: "Packaging supplier · Open now",
    tagline: "Boxes made to your size",
    post: "Now making printed cartons",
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
```

## Task 2. The line's geometry

**Files:** create `lib/ribbon-path.ts`, `lib/ribbon-path.test.ts`. Do not touch `lib/ribbon.ts`; that is the hero ring.

- [ ] Write the test, run `npm test`, see it fail. Write the code, run again. Expect 14 passes in total.
- [ ] Commit: `feat: add geometry for the page ribbon`.

`lib/ribbon-path.test.ts`

```ts
import assert from "node:assert/strict";
import { test } from "node:test";
import { lengthAtY, ribbonPath } from "./ribbon-path.ts";

test("no line without two points", () => {
  assert.equal(ribbonPath([]), "");
  assert.equal(ribbonPath([{ x: 1, y: 2 }]), "");
});

test("straight down is a straight line", () => {
  assert.equal(ribbonPath([{ x: 10, y: 0 }, { x: 10, y: 50 }]), "M 10 0 L 10 50");
});

test("a sideways move curves inside the gap", () => {
  assert.equal(ribbonPath([{ x: 0, y: 0 }, { x: 100, y: 80 }]), "M 0 0 C 0 40, 100 40, 100 80");
});

test("many points make one unbroken line", () => {
  const d = ribbonPath([{ x: 0, y: 0 }, { x: 100, y: 80 }, { x: 100, y: 200 }, { x: 0, y: 260 }]);
  assert.equal(d.match(/M/g)?.length, 1);
  assert.ok(d.endsWith("0 260"));
});

test("the shown length follows the reader and stays in range", () => {
  const s = [{ y: 0, length: 0 }, { y: 100, length: 100 }, { y: 100, length: 300 }, { y: 200, length: 400 }];
  assert.equal(lengthAtY([], 50), 0);
  assert.equal(lengthAtY(s, -20), 0);
  assert.equal(lengthAtY(s, 50), 50);
  assert.equal(lengthAtY(s, 150), 350);
  assert.equal(lengthAtY(s, 999), 400);
});
```

`lib/ribbon-path.ts`

```ts
// The gold line down the page (components/ribbon-line.tsx). Plain geometry, no DOM.
// lib/ribbon.ts is something else: the hero ring.

export type Point = { x: number; y: number };
const n = (v: number) => Math.round(v * 10) / 10;

// Leaves and enters every point vertically, so a sideways move stays inside the gap between two points' heights.
export function ribbonPath(points: Point[]): string {
  if (points.length < 2) return "";
  let d = `M ${n(points[0].x)} ${n(points[0].y)}`;
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1];
    const b = points[i];
    if (Math.abs(a.x - b.x) < 0.5) d += ` L ${n(b.x)} ${n(b.y)}`;
    else {
      const mid = (a.y + b.y) / 2;
      d += ` C ${n(a.x)} ${n(mid)}, ${n(b.x)} ${n(mid)}, ${n(b.x)} ${n(b.y)}`;
    }
  }
  return d;
}

export type Sample = { y: number; length: number };

// How much of the line to show when the reader has reached height y. Samples run from start to end.
export function lengthAtY(samples: Sample[], y: number): number {
  if (samples.length === 0 || y <= samples[0].y) return 0;
  const last = samples[samples.length - 1];
  if (y >= last.y) return last.length;
  let lo = 0;
  let hi = samples.length - 1;
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1;
    if (samples[mid].y <= y) lo = mid;
    else hi = mid;
  }
  const a = samples[lo];
  const b = samples[hi];
  const t = b.y === a.y ? 1 : (y - a.y) / (b.y - a.y);
  return a.length + (b.length - a.length) * t;
}
```

## Task 3. The line

**Files:** create `components/ribbon-line.tsx`.

How it works: `<RibbonLine>` wraps sections. `<RibbonMark line="a">` marks a point to pass through. Marks with the same `line` name join in page order. A new name starts a new stroke, which lets the line stop at the process wave and start again after it.

Never put a mark inside `<Reveal>`: that moves its children while they fade in, and the point would be measured in the wrong place.

- [ ] Write the file. Run `npx tsc --noEmit`. Expect no output.
- [ ] Commit: `feat: add the gold line that follows the reader`.

```tsx
"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { useReducedMotion } from "motion/react";
import { lengthAtY, ribbonPath, type Point, type Sample } from "@/lib/ribbon-path";

/*
  The gold line that runs down the page behind the content. Wrap the sections in <RibbonLine> and drop
  <RibbonMark line="a" className="..."/> where the line should pass; marks join up in page order.
  Each "line" name is a separate stroke, so the line can stop and start again.
*/

export function RibbonMark({ line, className }: { line: string; className: string }) {
  return <span aria-hidden="true" data-ribbon={line} className={`pointer-events-none absolute size-0 ${className}`} />;
}

const READ_LINE = 0.72; // the line is drawn down to this share of the screen height
const SAMPLES = 240;

export default function RibbonLine({ children }: { children: ReactNode }) {
  const wrap = useRef<HTMLDivElement>(null);
  const paths = useRef<(SVGPathElement | null)[]>([]);
  const [lines, setLines] = useState<string[]>([]);
  const reduce = useReducedMotion();

  // work the line out from the marks, and again whenever the layout changes size
  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    let raf = 0;
    const measure = () => {
      const box = el.getBoundingClientRect();
      const groups = new Map<string, Point[]>();
      el.querySelectorAll<HTMLElement>("[data-ribbon]").forEach((m) => {
        const r = m.getBoundingClientRect();
        const key = m.dataset.ribbon!;
        groups.set(key, [...(groups.get(key) ?? []), { x: r.left - box.left, y: r.top - box.top }]);
      });
      const next = [...groups.values()].map(ribbonPath).filter(Boolean);
      setLines((prev) => (prev.join() === next.join() ? prev : next));
    };
    const later = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(measure);
    };
    const ro = new ResizeObserver(later);
    ro.observe(el);
    later();
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, []);

  // draw it down to where the reader is
  useEffect(() => {
    const el = wrap.current;
    if (!el || lines.length === 0) return;
    const strokes = paths.current.slice(0, lines.length).flatMap((p) => {
      if (!p) return [];
      const total = p.getTotalLength();
      const samples: Sample[] = Array.from({ length: SAMPLES + 1 }, (_, i) => {
        const length = (total * i) / SAMPLES;
        return { length, y: p.getPointAtLength(length).y };
      });
      p.style.strokeDasharray = `${total}`;
      return [{ p, total, samples, shown: 0 }];
    });
    if (reduce) {
      strokes.forEach((s) => (s.p.style.strokeDashoffset = "0"));
      return;
    }
    let raf = 0;
    const step = () => {
      raf = 0;
      const y = window.innerHeight * READ_LINE - el.getBoundingClientRect().top;
      let moving = false;
      for (const s of strokes) {
        const target = lengthAtY(s.samples, y);
        s.shown += (target - s.shown) * 0.14;
        if (Math.abs(target - s.shown) < 0.5) s.shown = target;
        else moving = true;
        s.p.style.strokeDashoffset = `${s.total - s.shown}`;
      }
      if (moving) raf = requestAnimationFrame(step);
    };
    const wake = () => {
      if (!raf) raf = requestAnimationFrame(step);
    };
    wake();
    window.addEventListener("scroll", wake, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", wake);
    };
  }, [lines, reduce]);

  return (
    <div ref={wrap} className="relative isolate">
      <svg aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 size-full overflow-visible">
        {lines.map((d, i) => (
          <path
            key={i}
            ref={(p) => {
              paths.current[i] = p;
            }}
            d={d}
            fill="none"
            stroke="var(--color-champagne)"
            strokeWidth="2.25"
            strokeLinecap="round"
            style={{ strokeDasharray: "0 99999" }}
          />
        ))}
      </svg>
      {children}
    </div>
  );
}
```

## Task 4. The travelling order

**Files:** create `components/try-it/order-dot.tsx`.

This is separate from the line because it has a different life: it exists for 900ms, only after an order. The spec's file table put both in `ribbon-line.tsx`; splitting them is the one change from it.

- [ ] Write the file. Type-check. Commit: `feat: add the travelling order dot`.

```tsx
"use client";

import { useEffect, useRef, type RefObject } from "react";
import { ribbonPath, type Point } from "@/lib/ribbon-path";

const DURATION = 900;
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/*
  The order, as a gold dot, from the customer's website to the owner's screen. The parent mounts it when the order
  should travel and removes it on onLanded. `stops` are the elements it passes, measured when it starts.
*/
export default function OrderDot({ within, stops, onLanded }: { within: RefObject<HTMLElement | null>; stops: string[]; onLanded: () => void }) {
  const path = useRef<SVGPathElement>(null);
  const dot = useRef<SVGCircleElement>(null);
  const landed = useRef(onLanded);
  useEffect(() => {
    landed.current = onLanded;
  });

  useEffect(() => {
    const el = within.current;
    const p = path.current;
    const c = dot.current;
    if (!el || !p || !c) return;
    const box = el.getBoundingClientRect();
    const points = stops.flatMap((id): Point[] => {
      const r = document.getElementById(id)?.getBoundingClientRect();
      return r ? [{ x: r.left + r.width / 2 - box.left, y: r.top + r.height / 2 - box.top }] : [];
    });
    p.setAttribute("d", ribbonPath(points));
    const total = points.length < 2 ? 0 : p.getTotalLength();
    let raf = 0;
    let start = 0;
    const step = (now: number) => {
      start ||= now;
      const t = total === 0 ? 1 : Math.min(1, (now - start) / DURATION);
      if (total > 0) {
        const at = p.getPointAtLength(total * ease(t));
        c.setAttribute("cx", `${at.x}`);
        c.setAttribute("cy", `${at.y}`);
        c.style.opacity = "1";
      }
      if (t < 1) raf = requestAnimationFrame(step);
      else landed.current();
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [within, stops]);

  return (
    <svg aria-hidden="true" className="pointer-events-none absolute inset-0 z-10 size-full overflow-visible">
      <path ref={path} fill="none" />
      <circle ref={dot} r="8" fill="var(--color-champagne)" stroke="var(--color-raised)" strokeWidth="3" style={{ opacity: 0 }} />
    </svg>
  );
}
```

## Task 5. The three stages

**Files:** create `components/try-it/found.tsx`, `website.tsx`, `owner.tsx`.

Each is one opaque card: `rounded-card border border-line bg-raised p-5 shadow-soft sm:p-6`. Opaque matters, because the line passes behind. Each starts with its step number in a gold ring, the stage name in the `.eyebrow` style, and an `h3` with the spec's heading. Reuse shapes from `components/vignettes.tsx` (browser bar, buttons, chat bubbles). Text inside examples is at least 13px. Names use `[overflow-wrap:anywhere]` where they may wrap and `truncate` in single-line bars.

**`found.tsx`**: `Found({ b, name }: { b: Business; name: string })`

- Desktop: search result on the left, visiting card and social post on the right. Below 1024px: stacked.
- Search bar with `b.search`. Result card with `name`, `b.kind`, and Call, Directions and Website shapes. No stars. Two grey bars below stand for other results.
- Visiting card on ink, with `initials(name)`, `name` and `b.tagline`. Social post with the same initials and `b.post`.
- Pictures are `aria-hidden`. A caption reads "Example. Your real position depends on your area and competition."
- When the name changes, initials and text update at once with no animation, so typing feels direct.

**`website.tsx`**: `Website({ b, name, item, sent, onItem, onSend, onReset }: { b: Business; name: string; item: number; sent: boolean; onItem: (i: number) => void; onSend: () => void; onReset: () => void })`

- Browser bar showing `name`, then `name`, `b.tagline`, and the three items as native radio inputs inside a `fieldset` whose hidden legend is "Choose one". Show the price if there is one. Items are disabled once sent.
- The button `b.action` has `id="try-order-from"`, the dot's starting point, and is at least 44px high.
- After sending, a confirmation takes the button's place and keeps `id="try-order-from"`: `b.sentLine`, then "See it on the owner's screen" (`lg:hidden`, calls `scrollToId("try-owner")`) and "Try again" (`onReset`).
- Move focus to the confirmation (`tabIndex={-1}`) after sending, and back to the button after "Try again". Do not move focus on first load.
- Caption: "Example website. No real order is placed."

**`owner.tsx`**: `Owner({ b, name, rows, count, arrived, question, onAsk }: { b: Business; name: string; rows: Row[]; count: number; arrived: boolean; question: number; onAsk: (i: number) => void })`

- The root has `id="try-owner"`. The heading `b.ownerTitle` has `id="try-order-to"`, the dot's landing point.
- The list shows `rows`. The "New" row has a champagne wash and fades in over 300ms; the rest slide down with Motion's `layout`, skipped for reduced motion. Keep room for a fourth row so nothing below jumps.
- Until `arrived`, the fourth place reads "Send an order in step 2 and watch it arrive here."
- Counter: `b.counter.label` and `count`, with `tabular` figures.
- Assistant: two buttons with `aria-pressed` for the questions, and the chosen answer in a bubble inside an `aria-live="polite"` box. Label: "Example answers".
- Caption: "Example screen, with invented names and numbers."

- [ ] Write all three. Type-check. Commit: `feat: add the three demo stages`.

## Task 6. The section

**Files:** create `components/try-it.tsx`; change `app/page.tsx`.

- [ ] Write the file below.
- [ ] In `app/page.tsx`, import `RibbonLine` and `TryIt`, and put this directly before the "WHAT WE DO" section:

```tsx
<RibbonLine>
  <TryIt />
</RibbonLine>
```

- [ ] Run `npm test`, `npx tsc --noEmit` and `npm run build`. A `metadataBase` warning already exists and is handled in task 13.
- [ ] Commit: `feat: add the try-it section to the homepage`.

```tsx
"use client";

import { useEffect, useReducer, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import { services } from "@/lib/content";
import { businesses, businessOf, counterOf, demoReducer, initialDemo, NAME_MAX, rowsOf, shownName } from "@/lib/demo";
import { scrollToId } from "@/lib/scroll";
import { SERVICE_EVENT } from "./quote-form";
import { RibbonMark } from "./ribbon-line";
import Found from "./try-it/found";
import OrderDot from "./try-it/order-dot";
import Owner from "./try-it/owner";
import Website from "./try-it/website";

const STOPS = ["try-order-from", "try-order-to"];

/* "Try it with your business": the visitor's name runs through three examples, and one order crosses from the
   customer's side to the owner's. Rules and content: lib/demo.ts. Nothing typed here is stored or sent. */
export default function TryIt() {
  const [state, act] = useReducer(demoReducer, initialDemo);
  const [ownerSeen, setOwnerSeen] = useState(false);
  const stages = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const b = businessOf(state);
  const name = shownName(state);

  useEffect(() => {
    const el = document.getElementById("try-owner");
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setOwnerSeen(e.isIntersecting), { threshold: 0.5 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // the order lands once the owner's screen is in view: at once on desktop, on arrival on a phone
  const travelling = state.phase === "sent" && ownerSeen;
  useEffect(() => {
    if (travelling && reduce) act({ type: "arrive" });
  }, [travelling, reduce]);

  const chooseService = (id: string) => {
    window.dispatchEvent(new CustomEvent(SERVICE_EVENT, { detail: id }));
    history.replaceState(null, "", `?service=${id}#quote`);
    scrollToId("quote");
  };

  return (
    <section id="try" aria-labelledby="try-h" className="relative scroll-mt-16 pt-24 pb-16 sm:pt-32">
      <RibbonMark line="a" className="top-0 left-1/2" />
      <div className="mx-auto w-full max-w-[1240px] px-5 sm:px-8">
        <div className="relative">
          <RibbonMark line="a" className="-top-4 -left-2.5 sm:-left-4" />
          <div className="mx-auto max-w-[44rem] text-center">
            <h2 id="try-h" className="text-[clamp(1.9rem,3.3vw,2.6rem)] leading-[1.1] text-ink">
              See it with your own business.
            </h2>
            <p className="mt-3 text-[1.08rem] text-ink-soft">Type your business name and choose what you do. The examples below change to match.</p>
          </div>

          <div className="mx-auto mt-10 grid max-w-[44rem] gap-5">
            <div className="grid gap-2">
              <label htmlFor="try-name" className="text-sm font-medium text-ink">
                Your business name
              </label>
              <input
                id="try-name"
                type="text"
                autoComplete="organization"
                maxLength={NAME_MAX}
                placeholder={b.exampleName}
                value={state.typed}
                onChange={(e) => act({ type: "name", value: e.target.value })}
                className="h-14 w-full rounded-inner border border-line-strong bg-raised px-4 text-[1.05rem] text-ink outline-none transition-[border-color,box-shadow] duration-200 hover:border-slate/60 focus:border-ink focus:shadow-[0_0_0_3px_rgb(184_149_94/0.25)]"
              />
            </div>
            <fieldset>
              <legend className="text-sm font-medium text-ink">What you do</legend>
              <div className="mt-2 flex flex-wrap gap-2">
                {businesses.map((x) => (
                  <label key={x.id} className="cursor-pointer">
                    <input type="radio" name="try-type" value={x.id} checked={x.id === b.id} onChange={() => act({ type: "business", id: x.id })} className="peer sr-only" />
                    <span className="inline-flex min-h-11 items-center rounded-full border border-line-strong bg-raised px-5 text-[0.95rem] text-ink transition-colors duration-200 peer-checked:border-champagne peer-checked:bg-champagne peer-checked:font-medium peer-focus-visible:outline-2 peer-focus-visible:outline-offset-3 peer-focus-visible:outline-ink hover:border-ink/40">
                      {x.label}
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>
          </div>

          <div ref={stages} className="relative mt-14">
            <Found b={b} name={name} />
            <RibbonMark line="a" className="-left-2.5 sm:-left-4" />
            <div className="relative mt-20 grid gap-20 lg:grid-cols-2 lg:gap-24">
              <RibbonMark line="a" className="top-0 -left-2.5 sm:-left-4 lg:left-1/2" />
              <RibbonMark line="a" className="bottom-0 -left-2.5 sm:-left-4 lg:left-1/2" />
              <Website b={b} name={name} item={state.item} sent={state.phase !== "idle"} onItem={(index) => act({ type: "item", index })} onSend={() => act({ type: "send" })} onReset={() => act({ type: "reset" })} />
              <Owner b={b} name={name} rows={rowsOf(state)} count={counterOf(state)} arrived={state.phase === "arrived"} question={state.question} onAsk={(index) => act({ type: "ask", index })} />
            </div>
            {travelling && !reduce ? <OrderDot within={stages} stops={STOPS} onLanded={() => act({ type: "arrive" })} /> : null}
          </div>

          <p role="status" className="sr-only">
            {state.phase === "sent" ? `${b.sentLine} It is on its way to the owner's screen.` : null}
            {state.phase === "arrived" ? `${b.ownerTitle}: your ${b.items[state.item].name} is at the top. ${b.counter.label}: ${counterOf(state)}.` : null}
          </p>

          <div className="relative mt-20 rounded-card border border-line bg-raised p-6 text-center shadow-soft sm:p-10">
            <RibbonMark line="a" className="top-0 -left-2.5 sm:-left-4 lg:left-1/2" />
            <h3 className="text-[1.5rem] leading-tight [overflow-wrap:anywhere] text-ink">What should we help {name} with first?</h3>
            <div className="mt-6 flex flex-wrap justify-center gap-2.5">
              {[...services.map((s) => ({ id: s.id, name: s.name })), { id: "not-sure", name: "Not sure yet" }].map((s) => (
                <button key={s.id} type="button" onClick={() => chooseService(s.id)} className="min-h-11 rounded-full border border-line-strong bg-bg px-5 text-[0.95rem] text-ink transition-colors duration-200 hover:border-champagne hover:bg-champagne-wash">
                  {s.name}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
```

## Task 7. Check and polish phase 1

- [ ] Write a check script in the scratch folder that drives headless Chrome through its debugging port. Start a fresh browser for each size: one long session dropped its connection during the prototype run.
- [ ] At 375, 390, 768, 1024 and 1440px, with the name `Wwwwwwwwwwwwwwww Mmmmmmmmmmmmmmm`, check that:
  - `scrollWidth` equals the window width before and after an order;
  - the new row and lower count appear only when the owner's screen is in view;
  - no point on the line falls inside bare text (headings, labels, paragraphs outside cards);
  - "Websites" at the end selects Websites in the form;
  - there are no page errors.
- [ ] At 390px with reduced motion: the line is already drawn, there is no dot, and the order lands.
- [ ] By keyboard only: type a name, change type with arrow keys, pick an item, send, try again, ask a question, choose a service. Focus is always visible.
- [ ] With scripts off: the Sunrise Stores example is readable.
- [ ] With the processor slowed four times: scroll the section and record frame times. Aim for few frames over 33ms.
- [ ] Look at every screenshot. In the prototype the line was correct but plain. Try one lighter strand beside it that crosses at the turns, echoing the logo's twisted ring. Keep it only if it looks better and stays smooth.
- [ ] Commit fixes: `fix: polish the try-it section`.

## STOP: show the user

Send desktop and phone screenshots and the local address. Ask whether it has the interactive, creative feel they wanted. **Do not start phase 2 until they agree.** They reverted an earlier redesign on the same day it was made, so this check matters. If they dislike it, ask what specifically.

---

# Phase 2: the rest of the page

**Learned in phase 1. Follow these where they differ from the tasks below:**

- Do not add `scroll-mt-*` classes. The page already leaves 88px for the menu, and they are added on top of it.
- Give each section its own ribbon line name ("b", "c" and so on). One long line is redrawn whole whenever the page changes height, such as when a question opens.
- Keep the mark with `id="try-order-rail"`; the travelling order joins the ribbon there.
- Use `useStill` from `lib/use-still.ts` for reduced motion, not `useReducedMotion`, so content is never hidden on first load.
- The form fills in below the fold on phones. Show "You chose: [service]" at the top of the form card, announced to screen readers.
- The code printed in phase 1 is the starting version. The files in `website/` are now the truth.

## Task 8. Wording

**Files:** change `lib/content.ts`.

- [ ] Add `hero`, `faqs` and `nextSteps`, and rewrite `reasons`, all with the spec's exact wording.
- [ ] `nav` becomes Try it `#try`, Services `#services`, How we work `#process`, Why Falcro `#why`.
- [ ] Reorder `services`: websites, apps, design, ai, seo. This also orders the menu, footer, form and demo ending.
- [ ] Leave `story` and `quoteLabel` until task 10, because `journey.tsx` still uses them.
- [ ] In `app/page.tsx`, the footer uses `nav.slice(1)` to skip Services. Change it to `nav.filter((n) => n.href !== "#services")`, or Try it goes missing and Services appears twice.
- [ ] Check the longer menu fits at 768px and 1024px. Commit: `content: rewrite homepage wording`.

## Task 9. Hero

**Files:** change `app/page.tsx`.

- [ ] Headline words: Win, more, customers., Do, less, paperwork. Set `GOLD_FROM = 4`, put the line break after the third word, and update the `aria-label`.
- [ ] New text. The second button becomes "Try it with your business", linking to `#try`.
- [ ] Check both buttons are visible without scrolling at 375 × 667. Commit: `feat: new hero message`.

## Task 10. Services, and removing the bakery story

**Files:** create `components/services.tsx`; change `app/page.tsx`, `lib/content.ts`; delete `components/journey.tsx`, `components/vignettes.tsx`.

- [ ] Build the section from the spec: two wide panels, then three. Every panel is opaque, keeps `id="svc-<id>"`, and shows its headline, points and "Good for" line. One quote button follows.
- [ ] Move the `OPEN_SERVICE_EVENT` listener from `journey.tsx` into this component. The menu depends on it.
- [ ] Delete the two files and the `story` and `quoteLabel` fields. `grep -rn "story\|quoteLabel\|vignettes\|Journey" app components lib` should find nothing in use.
- [ ] Test all five services from the desktop menu, phone menu and footer. Commit: `feat: plain services section, remove the bakery story`.

## Task 11. Form

**Files:** change `components/quote-form.tsx`, `components/try-it.tsx`, `app/page.tsx`.

- [ ] Add to the schema:

```ts
email: z.string().trim().refine((v) => v === "" || z.email().safeParse(v).success, "Check the email address, or leave it empty."),
business: z.string().trim().max(80, "Use a shorter business name."),
```

- [ ] The event now carries an object: `export type ServiceChoice = { service: string; business?: string };`
- [ ] The form selects `service`. It fills `business` only when one is given and the visitor has not edited that field (`dirtyFields.business`). Read `formState.dirtyFields` during render, or react-hook-form does not track it.
- [ ] In `try-it.tsx`, send `{ service: id, business: typedName(state) || undefined }`. Use `typedName`, never `shownName`, so "Sunrise Stores" cannot reach the form.
- [ ] Field order, labels, "(optional)", the heading, "What happens next" and the line below the button follow the spec.
- [ ] Include both new fields in the mail-app text and the sent data. Leave out empty ones, so the form service never receives an empty `email`.
- [ ] The success message depends on whether an email was given. Keep everything typed when sending fails.
- [ ] Test against a local stand-in by setting `formEndpoint` temporarily: empty, invalid email, valid, server error, no connection. Put `formEndpoint` back to `""`. Never send test data to the live service.
- [ ] Commit: `feat: improve the quote form`.

## Task 12. Why Falcro, questions, footer, and the full line

**Files:** create `components/faq.tsx`; change `app/page.tsx`, `components/try-it.tsx`, `components/process.tsx`.

- [ ] Why Falcro uses the new `reasons`. Questions uses `components/ui/accordion.tsx` with `type="single" collapsible`, inside an opaque card. Answers must be in the page with scripts off, so add `forceMount` to the content and hide closed ones with CSS, plus a `noscript` rule that shows them.
- [ ] Footer: add Try it and Questions; wordmark becomes `text-[clamp(2.5rem,8vw,7rem)]`.
- [ ] Move `<RibbonLine>` in `page.tsx` so it wraps everything from Try it to the quote section. Then add marks:

| Line | Where | Desktop | Below 1024px |
| --- | --- | --- | --- |
| a | Bottom of the demo's ending card | centre | left margin |
| a | Top of Services, above its heading | left margin | left margin |
| a | Start of the process wave | left end of the wave | top of the step list, left margin |
| b | End of the process wave | right end of the wave | bottom of the step list, left margin |
| b | Just below the wave | right margin | left margin |
| b | Bottom of Questions | right margin | left margin |
| b | Top of the form card | centre of the card | left margin |

- [ ] Margins are `-left-2.5 sm:-left-4` and `-right-4`, as in `try-it.tsx`. Every sideways move must sit in an empty gap of at least 64px.
- [ ] Repeat the "no text crossed" check for the whole page. Commit: `feat: finish the page and join it with the ribbon`.

## Task 13. Link preview image

**Files:** create `public/share.jpg`; change `app/layout.tsx`.

- [ ] Make a 1200 × 630 page in the scratch folder with the logo mark, the headline and the site's fonts. Capture it with headless Chrome, then convert with `sips -s format jpeg`. Keep it under 300 KB.
- [ ] Set the share title to "Falcro Groups: win more customers, do less paperwork".
- [ ] `metadataBase` still needs the real domain. Without it the build writes a `localhost` address for the image, so previews will not work until the domain is set. Leave the `CLIENT` note and tell the user.
- [ ] Commit: `feat: add the link preview image`.

## Task 14. Final check

- [ ] `npm test`, `npx tsc --noEmit`, `npm run build`.
- [ ] Repeat task 7's checks for the whole page, from the built site in `out/`.
- [ ] Contrast of at least 4.5:1 for normal text, and at least 15px outside the examples.
- [ ] No development badge in `out/`.
- [ ] Search the page for WhatsApp as a contact method, project claims, counts and leftover bakery text.
- [ ] Add `npm test` to `README.md`, and correct its old colours and fonts.
- [ ] Update the project memory with the new page structure.
- [ ] Report what passed, what did not, and what is still needed. Do not push or deploy without being asked.

## Still needed from Falcro before launch

1. A Web3Forms key.
2. The website's domain, for link previews.
3. Who owns the code and domain after a project, to add that question.
