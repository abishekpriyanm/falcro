import { Check, ChevronRight, MapPin, MessageCircle, Navigation, Phone, Search, Send, Sparkles, Star } from "lucide-react";
import type { ReactNode } from "react";

/*
  Small, honest pictures of what each service puts in a customer's hands, all for one example business: a
  neighbourhood bakery. Built from type and simple shapes (no photographs, by the client's request).
  They are examples, captioned as such, and hidden from screen readers: the chapter text says the same thing.
*/

function Frame({ children, caption }: { children: ReactNode; caption: string }) {
  return (
    <figure className="w-full">
      <div aria-hidden="true" className="relative overflow-hidden rounded-card border border-line bg-raised p-5 shadow-soft sm:p-6">
        {children}
      </div>
      <figcaption className="mt-3 text-[0.85rem] text-slate">{caption}</figcaption>
    </figure>
  );
}

const Btn = ({ children, solid }: { children: ReactNode; solid?: boolean }) => (
  <span
    className={
      solid
        ? "inline-flex items-center gap-1.5 rounded-full bg-champagne px-3 py-1.5 text-[0.78rem] font-medium text-ink"
        : "inline-flex items-center gap-1.5 rounded-full border border-line-strong bg-bg px-3 py-1.5 text-[0.78rem] font-medium text-ink"
    }
  >
    {children}
  </span>
);

/* SEO: the bakery at the top of a local search */
function Found() {
  return (
    <Frame caption={"Example: the bakery listed first when someone nearby\u00a0searches."}>
      <div className="flex items-center gap-2.5 rounded-full border border-line-strong bg-bg px-4 py-2.5 text-[0.88rem] text-ink">
        <Search className="size-4 text-slate" strokeWidth={1.75} />
        cake shop near me
      </div>
      <div className="mt-4 rounded-inner border border-champagne/60 bg-bg p-4 shadow-[0_8px_24px_-16px_rgb(138_95_36/0.6)]">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="font-display text-[1.02rem] font-bold text-ink">Sunrise Bakery</p>
            <p className="mt-0.5 flex items-center gap-1 text-[0.8rem] text-ink-soft">
              <span className="flex text-champagne">
                {Array.from({ length: 5 }, (_, i) => (
                  <Star key={i} className="size-3 fill-current" strokeWidth={0} />
                ))}
              </span>
              Bakery · Open now
            </p>
          </div>
          <MapPin className="size-5 shrink-0 text-champagne" strokeWidth={1.75} />
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          <Btn solid>
            <Phone className="size-3.5" strokeWidth={2} /> Call
          </Btn>
          <Btn>
            <Navigation className="size-3.5" strokeWidth={2} /> Directions
          </Btn>
          <Btn>Website</Btn>
        </div>
      </div>
      <div className="mt-3 space-y-2 px-1 opacity-60">
        <div className="h-2.5 w-2/5 rounded-full bg-line" />
        <div className="h-2 w-3/5 rounded-full bg-line" />
      </div>
    </Frame>
  );
}

/* Design and branding: one look on the card, the poster and the post */
function Trusted() {
  const Mark = ({ size = "size-9", inverted = false }: { size?: string; inverted?: boolean }) => (
    <span
      className={`grid ${size} shrink-0 place-items-center rounded-full font-display text-[0.8rem] font-bold ${
        inverted ? "bg-champagne text-ink" : "bg-ink text-[#f3d9a4]"
      }`}
    >
      SB
    </span>
  );
  return (
    <Frame caption={"Example: the same look on the visiting card, the poster and the social\u00a0post."}>
      <div className="grid grid-cols-[1.15fr_1fr] gap-3">
        <div className="flex flex-col justify-between rounded-inner bg-ink p-4 text-[#f7f1e6]">
          <Mark inverted />
          <div className="mt-6">
            <p className="font-display text-[0.95rem] font-bold">Sunrise Bakery</p>
            <p className="text-[0.75rem] text-[#d8cbb3]">Fresh every morning</p>
          </div>
        </div>
        <div className="grid gap-3">
          <div className="rounded-inner border border-line bg-champagne-wash p-3">
            <p className="font-display text-[0.8rem] font-bold text-ink">Festival offer</p>
            <p className="text-[0.75rem] text-ink-soft">Order your cake early</p>
          </div>
          <div className="flex items-center gap-2 rounded-inner border border-line bg-bg p-3">
            <Mark size="size-7" />
            <span className="text-[0.75rem] text-ink-soft">New today: plum cake</span>
          </div>
        </div>
      </div>
      <div className="mt-4 flex items-center gap-2">
        {["#16181b", "#c68b40", "#f3e6cf", "#f7f1e6"].map((c) => (
          <span key={c} className="size-6 rounded-full border border-line" style={{ background: c }} />
        ))}
        <span className="ml-1 text-[0.75rem] text-slate">One set of colours, everywhere</span>
      </div>
    </Frame>
  );
}

/* Websites: one-tap actions, and the owner editing a price */
function Enquiry() {
  return (
    <Frame caption={"Example: the bakery's website, and the owner changing a\u00a0price."}>
      <div className="overflow-hidden rounded-inner border border-line bg-bg">
        <div className="flex items-center gap-1.5 border-b border-line px-3 py-2">
          {[0, 1, 2].map((i) => (
            <span key={i} className="size-2 rounded-full bg-line-strong" />
          ))}
          <span className="ml-2 rounded-full bg-raised px-3 py-0.5 text-[0.75rem] text-slate">sunrisebakery.in</span>
        </div>
        <div className="p-4">
          <p className="font-display text-[1.05rem] leading-snug font-bold text-ink">Fresh cakes, made to order</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <Btn solid>
              <Phone className="size-3.5" strokeWidth={2} /> Call
            </Btn>
            <Btn>
              <MessageCircle className="size-3.5" strokeWidth={2} /> WhatsApp
            </Btn>
            <Btn>
              <Send className="size-3.5" strokeWidth={2} /> Enquire
            </Btn>
          </div>
        </div>
      </div>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-inner border border-dashed border-line-strong bg-raised px-4 py-3">
        <span className="text-[0.8rem] text-ink-soft">Black forest, 1 kg</span>
        <span className="flex items-center gap-2 text-[0.85rem]">
          <span className="text-[0.75rem] text-slate">Price</span>
          <span className="inline-flex items-center rounded-inner border border-champagne bg-bg px-2.5 py-0.5 font-medium text-ink ring-2 ring-champagne/25 tabular">
            ₹700
            <span className="ml-0.5 inline-block h-3.5 w-[1.5px] bg-champagne-ink" />
          </span>
          <span className="inline-flex items-center gap-1 text-[0.75rem] font-medium text-champagne-ink">
            <Check className="size-3.5" strokeWidth={2.25} />
            Saved
          </span>
        </span>
      </div>
    </Frame>
  );
}

/* Apps and business software: orders and stock in one place */
function Run() {
  const orders = [
    { who: "Priya", what: "Birthday cake", state: "Ready" },
    { who: "Karthik", what: "2 dozen cupcakes", state: "Baking" },
    { who: "Meena", what: "Plum cake", state: "Booked" },
  ];
  return (
    <Frame caption={"Example: today's orders and stock, in one place instead of a\u00a0notebook."}>
      <div className="flex items-baseline justify-between">
        <p className="font-display text-[1rem] font-bold text-ink">Today's orders</p>
        <span className="text-[0.75rem] text-slate">Sunrise Bakery</span>
      </div>
      <ul className="mt-3 divide-y divide-line rounded-inner border border-line bg-bg">
        {orders.map((o) => (
          <li key={o.who} className="flex items-center justify-between gap-3 px-4 py-2.5 text-[0.82rem]">
            <span className="text-ink">
              {o.who} <span className="text-slate">· {o.what}</span>
            </span>
            <span
              className={
                o.state === "Ready"
                  ? "rounded-full bg-champagne px-2.5 py-0.5 text-[0.75rem] font-medium text-ink"
                  : "rounded-full border border-line-strong px-2.5 py-0.5 text-[0.75rem] text-ink-soft"
              }
            >
              {o.state}
            </span>
          </li>
        ))}
      </ul>
      <div className="mt-3 flex items-center justify-between rounded-inner border border-champagne/60 bg-champagne-wash px-4 py-2.5 text-[0.8rem]">
        <span className="text-ink">Butter running low: 2 kg left</span>
        <span className="flex items-center gap-0.5 font-medium text-champagne-ink">
          Reorder <ChevronRight className="size-3.5" strokeWidth={2} />
        </span>
      </div>
    </Frame>
  );
}

/* AI: a question answered at night, and a bill typed automatically */
function Handled() {
  return (
    <Frame caption={"Example: a question answered after closing time, and a bill entered without\u00a0typing."}>
      <div className="grid gap-2.5 text-[0.84rem]">
        <p className="max-w-[80%] justify-self-end rounded-inner rounded-br-[4px] bg-ink px-3.5 py-2 text-[#f7f1e6]">Are you open on Sunday? 10:42 pm</p>
        <div className="flex max-w-[86%] items-start gap-2">
          <span className="mt-1 grid size-6 shrink-0 place-items-center rounded-full bg-champagne-wash">
            <Sparkles className="size-3.5 text-champagne-ink" strokeWidth={1.75} />
          </span>
          <p className="rounded-inner rounded-tl-[4px] border border-line bg-bg px-3.5 py-2 text-ink">
            Yes, 8 am to 9 pm. Would you like to pre-order a cake for pickup?
          </p>
        </div>
      </div>
      <div className="mt-4 flex items-center gap-3 rounded-inner border border-line bg-bg px-4 py-3 text-[0.8rem]">
        <span className="grid size-7 shrink-0 place-items-center rounded-full bg-champagne">
          <Check className="size-4 text-ink" strokeWidth={2.25} />
        </span>
        <span className="text-ink">
          Supplier bill read and entered{" "}
          <span className="block text-slate sm:inline">
            <span className="hidden sm:inline">·&nbsp;</span>no&nbsp;typing
          </span>
        </span>
      </div>
    </Frame>
  );
}

export const vignettes: Record<string, () => React.JSX.Element> = {
  seo: Found,
  design: Trusted,
  websites: Enquiry,
  apps: Run,
  ai: Handled,
};
