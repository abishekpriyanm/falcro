"use client";

import { useEffect, useId, useRef, useState } from "react";
import { flushSync } from "react-dom";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { AnimatePresence, motion } from "motion/react";
import {
  AppWindow,
  ArrowRight,
  Bot,
  Check,
  FileSpreadsheet,
  MapPinned,
  MessageSquare,
  Minus,
  Monitor,
  PackageCheck,
  Smartphone,
  Sparkles,
  SwatchBook,
  TabletSmartphone,
  TrendingUp,
  type LucideIcon,
} from "lucide-react";
import { QUOTE, services, type Service } from "@/lib/content";
import { scrollToId } from "@/lib/scroll";
import { useStill } from "@/lib/use-still";
import { cn } from "@/lib/utils";
import { SERVICE_EVENT, type ServiceChoice } from "./quote-form";
import Spotlight from "./spotlight";
import { SampleNote } from "./try-it/stage-head";
import { Button } from "./ui/button";
import { EASE, PILL } from "@/lib/motion";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const serviceIcons: Record<string, LucideIcon> = {
  websites: AppWindow,
  apps: TabletSmartphone,
  ai: Sparkles,
  design: SwatchBook,
  seo: MapPinned,
};

/*
  What we build: an interactive master-detail explorer paired with a live visual stage for each service.
  Every #svc-<id> anchor stays intact; clicking any link to #svc-<id> activates and reveals that service.
*/
export default function Services() {
  const [activeId, setActiveId] = useState<string>(services[0].id);
  const [settled, setSettled] = useState(false); // panels change at once, for a link that is about to scroll here
  const activeRef = useRef(activeId);
  const still = useStill();
  const stopHolding = useRef<(() => void) | null>(null);

  useEffect(() => {
    activeRef.current = activeId;
  }, [activeId]);
  useEffect(() => () => stopHolding.current?.(), []);

  // On a phone the open panel above closes as this one opens, which would carry the tapped heading up behind the menu.
  // Keep it where the finger is until the panels settle, or until the visitor scrolls.
  const open = (id: string, heading: HTMLElement) => {
    stopHolding.current?.();
    if (window.matchMedia("(max-width: 1023px)").matches) {
      const start = heading.getBoundingClientRect().top;
      const until = performance.now() + 450;
      let raf = 0;
      const hold = () => {
        const moved = heading.getBoundingClientRect().top - start;
        if (Math.abs(moved) >= 1) window.scrollBy({ top: moved, behavior: "instant" });
        if (performance.now() < until) raf = requestAnimationFrame(hold);
        else stop();
      };
      const stop = () => {
        cancelAnimationFrame(raf);
        window.removeEventListener("touchmove", stop);
        window.removeEventListener("wheel", stop);
        stopHolding.current = null;
      };
      window.addEventListener("touchmove", stop, { passive: true });
      window.addEventListener("wheel", stop, { passive: true });
      stopHolding.current = stop;
      raf = requestAnimationFrame(hold);
    }
    setActiveId(id);
  };

  // A link to a service settles the panels at once, with no animation: the scroll to it is measured straight after, and
  // a panel still closing above would leave the page in the wrong place.
  useEffect(() => {
    const show = (hash: string) => {
      const id = hash.startsWith("#svc-") ? hash.slice(5) : "";
      if (!services.some((s) => s.id === id)) return null;
      stopHolding.current?.();
      const changed = activeRef.current !== id;
      flushSync(() => {
        setSettled(true);
        setActiveId(id);
      });
      requestAnimationFrame(() => requestAnimationFrame(() => setSettled(false)));
      return changed ? id : null;
    };
    // The browser has already moved to the old position when the page loads with a hash, or on Back and Forward.
    const onHash = () => {
      const id = show(window.location.hash);
      if (id) document.getElementById(`svc-${id}`)?.scrollIntoView({ behavior: "instant", block: "start" });
    };
    const onHashLink = (e: MouseEvent) => {
      const link = (e.target as Element).closest?.<HTMLAnchorElement>('a[href^="#svc-"]');
      if (link) show(link.hash);
    };
    const first = requestAnimationFrame(onHash);
    window.addEventListener("hashchange", onHash);
    window.addEventListener("click", onHashLink, true); // before the link's own scroll
    return () => {
      cancelAnimationFrame(first);
      window.removeEventListener("hashchange", onHash);
      window.removeEventListener("click", onHashLink, true);
    };
  }, []);

  const activeService = services.find((s) => s.id === activeId) ?? services[0];

  const requestQuote = (id: string) => {
    window.dispatchEvent(new CustomEvent<ServiceChoice>(SERVICE_EVENT, { detail: { service: id } }));
    history.replaceState(null, "", `?service=${id}#quote`);
    scrollToId("quote-form");
  };

  return (
    <div className="grid gap-10 lg:grid-cols-12 lg:items-start lg:gap-12">
      {/* Service selector list (each article keeps its #svc-<id> anchor) */}
      <div className="grid gap-3 [overflow-anchor:none] lg:col-span-6">
        {services.map((s) => {
          const isActive = s.id === activeId;
          const Icon = serviceIcons[s.id] ?? AppWindow;
          return (
            <article
              key={s.id}
              id={`svc-${s.id}`}
              aria-labelledby={`svc-${s.id}-h`}
              className={cn(
                "rounded-card border transition-[background-color,border-color,box-shadow] ease-out-quart",
                isActive ? "border-champagne bg-raised shadow-soft" : "border-line bg-surface/55 hover:border-line-strong hover:bg-raised/80",
              )}
            >
              <button
                type="button"
                aria-expanded={isActive}
                aria-controls={`svc-panel-${s.id}`}
                onClick={(e) => open(s.id, e.currentTarget)}
                className="flex w-full cursor-pointer items-start justify-between gap-4 p-5 text-left sm:p-6"
              >
                <div className="flex min-w-0 items-start gap-3.5">
                  <span
                    aria-hidden="true"
                    className={cn(
                      "mt-0.5 grid size-10 shrink-0 place-items-center rounded-inner border transition ",
                      isActive ? "border-champagne bg-champagne text-ink" : "border-line-strong bg-raised text-champagne-ink",
                    )}
                  >
                    <Icon className="size-5" strokeWidth={1.75} />
                  </span>
                  <div className="min-w-0">
                    <h3 id={`svc-${s.id}-h`} className="text-[clamp(1.25rem,2vw,1.5rem)] leading-[1.15] tracking-[-0.02em] text-ink">
                      {s.name}
                    </h3>
                    <p className="mt-1.5 text-[0.98rem] leading-snug text-ink-soft">{s.headline}</p>
                  </div>
                </div>
                <span
                  aria-hidden="true"
                  className={cn(
                    "mt-1 grid size-8 shrink-0 place-items-center rounded-full border transition-transform duration-300 ease-out-quart",
                    isActive ? "rotate-90 border-champagne bg-champagne-wash text-ink" : "border-line-strong bg-raised text-slate",
                  )}
                >
                  <ArrowRight className="size-4" strokeWidth={1.75} />
                </span>
              </button>

              <div
                id={`svc-panel-${s.id}`}
                aria-hidden={!isActive}
                className={cn(
                  "grid transition-[grid-template-rows,opacity] duration-300 ease-out-expo motion-reduce:transition-none",
                  settled && "transition-none",
                  isActive ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0",
                )}
              >
                <div className="overflow-hidden">
                  <div className="border-t border-line px-5 pt-4 pb-6 sm:px-6">
                    <ul className="grid gap-2.5">
                      {s.points.map((p) => (
                        <li key={p} className="grid grid-cols-[18px_1fr] gap-3 text-[0.98rem] leading-normal text-ink">
                          <Check className="mt-[0.22em] size-[18px] text-champagne-ink" strokeWidth={2} aria-hidden />
                          <span>{p}</span>
                        </li>
                      ))}
                    </ul>
                    <p className="mt-4 rounded-inner bg-surface/75 px-3.5 py-2.5 text-[0.92rem] leading-normal text-ink-soft">
                      <span className="font-medium text-ink">Good for: </span>
                      {s.goodFor}
                    </p>

                    {/* On mobile/tablet, show the interactive preview directly inside the active card */}
                    {isActive ? (
                      <div className="mt-5 lg:hidden">
                        <ServicePreview service={s} still={still} play />
                      </div>
                    ) : null}

                    <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
                      <button
                        type="button"
                        tabIndex={isActive ? 0 : -1}
                        onClick={() => requestQuote(s.id)}
                        className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full bg-champagne px-5 text-[0.95rem] font-medium text-ink shadow-[inset_0_1px_0_rgb(255_255_255/0.28)] transition hover:bg-champagne-hover"
                      >
                        <span>
                          Get a quote for this service<span className="sr-only">: {s.name}</span>
                        </span>
                        <ArrowRight className="size-4" strokeWidth={1.75} aria-hidden />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </article>
          );
        })}

        <div className="mt-3 flex flex-col gap-4 rounded-card border border-line bg-surface/55 p-5 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[1rem] text-ink-soft">Choose one, or combine them. Every service starts with a quote.</p>
          <Button asChild size="md" className="w-full shrink-0 sm:w-auto">
            <a href="#quote">
              {QUOTE}
              <ArrowRight className="size-4 transition-transform duration-300 ease-out-quart group-hover/btn:translate-x-0.5" strokeWidth={1.75} aria-hidden />
            </a>
          </Button>
        </div>
      </div>

      {/* Desktop sticky interactive preview stage */}
      <div className="hidden lg:sticky lg:top-24 lg:col-span-6 lg:block">
        <Spotlight className="overflow-hidden rounded-card border border-line-strong bg-raised p-6 shadow-lift">
          <div className="relative z-10">
            <p className="border-b border-line pb-4 font-display text-[1.2rem] font-bold tracking-[-0.015em] text-ink">{activeService.name}</p>

            {/* all of them in one cell, so the panel is always as tall as the tallest and nothing below or beside it moves */}
            <div className="mt-4 grid">
              {services.map((s) => {
                const on = s.id === activeId;
                return (
                  <div key={s.id} inert={!on} className={cn("col-start-1 row-start-1", !on && "invisible")}>
                    <ServicePreview service={s} still={still} play={on} />
                  </div>
                );
              })}
            </div>
          </div>
        </Spotlight>
      </div>
    </div>
  );
}

// What each picture is, and what to try in it. Everything shown inside is made up.
const sampleNotes: Record<string, string> = {
  websites: "A made-up shop. Switch the screen, or change its offer.",
  apps: "A made-up order. Mark it ready and watch both screens change.",
  ai: "Made-up questions and answers. Pick one to see the reply.",
  design: "A made-up brand. See it on three different things.",
  seo: "What we set up. Your position in search depends on your area and competition.",
};

// Each time a service is opened its picture puts itself together, piece by piece ([data-piece], in page order).
function ServicePreview({ service, still, play }: { service: Service; still: boolean; play: boolean }) {
  const ref = useRef<HTMLElement>(null);
  useGSAP(
    () => {
      if (!play || still || !ref.current?.offsetParent) return;
      gsap.fromTo(
        "[data-piece]",
        { opacity: 0, y: 12 },
        {
          opacity: 1,
          y: 0,
          duration: 0.4,
          ease: "power3.out",
          stagger: 0.06,
          delay: 0.04,
          clearProps: "opacity,transform",
          scrollTrigger: { trigger: ref.current, start: "top 92%", once: true },
        },
      );
    },
    { scope: ref, dependencies: [play, still], revertOnUpdate: true },
  );
  return (
    <figure ref={ref}>
      <SampleNote>{sampleNotes[service.id]}</SampleNote>
      <Picture service={service} still={still} />
    </figure>
  );
}

function Picture({ service, still }: { service: Service; still: boolean }) {
  switch (service.id) {
    case "websites":
      return <WebsitesPreview still={still} />;
    case "apps":
      return <AppsPreview still={still} />;
    case "ai":
      return <AiBeamPreview still={still} />;
    case "design":
      return <DesignPreview still={still} />;
    case "seo":
      return <SeoPreview still={still} />;
    default:
      return null;
  }
}

/* 1. Websites: interactive desktop/mobile viewport + live offer text toggle */
function WebsitesPreview({ still }: { still: boolean }) {
  const [device, setDevice] = useState<"desktop" | "phone">("desktop");
  const [edited, setEdited] = useState(false);
  const uid = useId(); // a phone and a desktop copy are both on the page, and each needs its own pill

  return (
    <div className="rounded-inner bg-bg p-4 sm:p-5">
      <div data-piece className="flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex rounded-full border border-line-strong bg-raised p-1">
          {(["desktop", "phone"] as const).map((mode) => {
            const on = device === mode;
            return (
              <button
                key={mode}
                type="button"
                aria-pressed={on}
                onClick={() => setDevice(mode)}
                className={cn(
                  "relative inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-full px-3 text-[0.82rem] transition lg:min-h-9",
                  on ? "font-medium text-ink" : "text-ink-soft hover:text-ink",
                )}
              >
                {on ? (
                  <motion.span
                    layoutId={`${uid}-device`}
                    transition={still ? { duration: 0.01 } : PILL}
                    className="absolute inset-0 rounded-full bg-champagne"
                  />
                ) : null}
                {mode === "desktop" ? <Monitor className="relative z-10 size-3.5" /> : <Smartphone className="relative z-10 size-3.5" />}
                <span className="relative z-10 capitalize">{mode}</span>
              </button>
            );
          })}
        </div>
        <button
          type="button"
          onClick={() => setEdited((v) => !v)}
          className="min-h-11 cursor-pointer rounded-full border border-champagne bg-champagne-wash px-3.5 text-[0.82rem] font-medium text-ink transition hover:bg-champagne/40 lg:min-h-9"
        >
          {edited ? "Reset offer" : "Edit offer yourself"}
        </button>
      </div>

      <div className="mt-4 flex justify-center">
        <motion.div
          layout={!still}
          transition={still ? { duration: 0.01 } : { type: "spring", stiffness: 320, damping: 30 }}
          className={cn(
            "overflow-hidden rounded-inner bg-raised",
            device === "phone" ? "w-[15.5rem]" : "w-full",
          )}
        >
          <div data-piece className="flex items-center gap-1.5 border-b border-line bg-surface/80 px-3 py-2">
            <span className="size-2 rounded-full bg-line-strong" />
            <span className="size-2 rounded-full bg-line-strong" />
            <span className="ml-1 truncate font-mono text-[0.72rem] text-slate">yourbusiness.in</span>
          </div>
          <div className="p-4">
            <div data-piece className="flex items-center justify-between gap-2">
              <span data-piece className="font-display text-[0.95rem] font-bold text-ink">Kaveri Textiles</span>
              <span className="rounded-full bg-champagne px-2.5 py-0.5 text-[0.75rem] font-medium text-ink">Call now</span>
            </div>
            <div data-piece>
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={edited ? "sale" : "regular"}
                initial={still ? false : { opacity: 0.35, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.16 }}
                className={cn(
                  "mt-3 rounded-[8px] p-3",
                  edited ? "bg-champagne-wash" : "bg-surface/80",
                )}
              >
                <p className="font-display text-[1rem] font-bold text-ink">
                  {edited ? "Pongal Collection · 20% off" : "Handloom silks, direct from weavers"}
                </p>
                <p className="mt-1 text-[0.82rem] text-ink-soft">
                  {edited ? "Changed from the control page, with no tech skills needed." : "Visit the store or send an enquiry in one tap."}
                </p>
              </motion.div>
            </AnimatePresence>
            </div>
            <div data-piece className={cn("mt-3 grid gap-2 border-t border-line pt-3", device === "phone" ? "grid-cols-1" : "grid-cols-2")}>
              <div className="rounded-[8px] bg-bg px-3 py-2 text-[0.8rem] text-ink">
                <span className="block font-medium">Silk sarees</span>
                <span className="text-slate tabular">{edited ? "From ₹2,400" : "From ₹3,000"}</span>
              </div>
              <div className="rounded-[8px] bg-bg px-3 py-2 text-[0.8rem] text-ink">
                <span className="block font-medium">Custom tailoring</span>
                <span className="text-slate">Ready in 48 hrs</span>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}

/* 2. Apps & Business Software: live Customer App <-> Staff ERP state sync */
function AppsPreview({ still }: { still: boolean }) {
  const [packed, setPacked] = useState(false);

  return (
    <div className="rounded-inner bg-bg p-4 sm:p-5">
      <div data-piece className="flex items-center justify-between gap-2">
        <p data-piece className="text-[0.88rem] font-medium text-ink">One tap updates the customer and the stock</p>
        <button
          type="button"
          onClick={() => setPacked((v) => !v)}
          className="min-h-11 shrink-0 cursor-pointer rounded-full bg-champagne px-3.5 text-[0.82rem] font-medium text-ink transition hover:bg-champagne-hover lg:min-h-9"
        >
          {packed ? "Reset order" : "Mark order ready"}
        </button>
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <div data-piece className="rounded-inner bg-raised p-3.5">
          <div className="flex items-center justify-between text-[0.78rem] text-slate">
            <span>Customer phone app</span>
            <Smartphone className="size-3.5 text-champagne-ink" />
          </div>
          <p className="mt-2 font-display text-[0.95rem] font-bold text-ink">Order #204 · Family Pack</p>
          <div className="mt-3 flex items-center gap-2">
            <span
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[0.78rem] font-medium transition duration-300",
                packed ? "bg-champagne text-ink" : "bg-surface text-ink-soft",
              )}
            >
              <PackageCheck className="size-3.5" />
              {packed ? "Ready for pickup" : "Preparing now"}
            </span>
          </div>
        </div>

        <div data-piece className="rounded-inner bg-raised p-3.5">
          <div className="flex items-center justify-between text-[0.78rem] text-slate">
            <span>Staff stock screen</span>
            <span className="tabular font-medium text-champagne-ink">Live sync</span>
          </div>
          <p className="mt-2 text-[0.85rem] text-ink-soft">Boxes remaining</p>
          <div className="mt-1 flex items-baseline gap-2">
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={packed ? "17" : "18"}
                initial={still ? false : { opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 6 }}
                transition={{ duration: 0.2 }}
                className="font-display text-[1.45rem] font-bold text-ink tabular"
              >
                {packed ? "17" : "18"}
              </motion.span>
            </AnimatePresence>
            <span className="text-[0.8rem] text-slate">{packed ? "Stock and bill updated" : "In stock"}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

/* 3. AI for your business: Animated Beam workflow (Inputs -> Falcro AI -> Business Output) */
const aiFlows = [
  {
    id: "chat",
    label: "Website chat",
    icon: MessageSquare,
    input: "“Do you have slots open tomorrow at 6 pm?”",
    outputTitle: "A reply with a booking link",
    outputBody: "“Yes, 6:00 pm and 6:30 pm are free tomorrow. Tap here to confirm your visit.”",
  },
  {
    id: "bills",
    label: "Paper bills",
    icon: FileSpreadsheet,
    input: "Supplier invoice photo · 14 line items",
    outputTitle: "Entered into stock and accounts",
    outputBody: "All 14 items are read from the photo and added to your stock and purchases.",
  },
  {
    id: "data",
    label: "Owner question",
    icon: TrendingUp,
    input: "“What is running low before the weekend?”",
    outputTitle: "Plain answer from your own records",
    outputBody: "Butter (2 kg left) and 500 g boxes (12 left) need reorder before Friday noon.",
  },
] as const;

function AiBeamPreview({ still }: { still: boolean }) {
  const [selected, setSelected] = useState(0);
  const current = aiFlows[selected];
  const starts = [58, 180, 302];

  return (
    <div className="rounded-inner bg-bg p-4 sm:p-5">
      {/* Input channels — full-width row on sm+ so labels stay readable and never cramp the output */}
      <div data-piece className="grid gap-2 sm:grid-cols-3">
        {aiFlows.map((flow, idx) => {
          const Icon = flow.icon;
          const on = idx === selected;
          return (
            <button
              key={flow.id}
              type="button"
              aria-pressed={on}
              onClick={() => setSelected(idx)}
              className={cn(
                "flex min-h-11 cursor-pointer items-center gap-2 rounded-inner border px-3 py-2 text-left text-[0.82rem] leading-tight transition-[background-color,border-color,color,box-shadow] sm:justify-center sm:px-2 sm:text-center lg:min-h-10 xl:px-3 xl:text-[0.84rem]",
                on
                  ? "border-champagne bg-champagne-wash font-medium text-ink shadow-[0_1px_2px_rgb(60_40_10/0.06)]"
                  : "border-line bg-raised text-ink-soft hover:border-line-strong hover:text-ink",
              )}
            >
              <Icon className={cn("size-4 shrink-0", on ? "text-champagne-ink" : "text-slate")} strokeWidth={1.8} />
              <span>{flow.label}</span>
            </button>
          );
        })}
      </div>

      {/* Animated convergence beams + central AI core */}
      <div data-piece className="relative flex h-14 items-center justify-center sm:h-[72px]">
        <svg viewBox="0 0 360 72" preserveAspectRatio="none" className="hidden size-full sm:block" aria-hidden="true">
          {starts.map((x, idx) => {
            const active = idx === selected;
            const d = idx === 1 ? "M 180 0 L 180 72" : `M ${x} 0 C ${x} 28, 180 14, 180 40 L 180 72`;
            return (
              <g key={x}>
                <path d={d} fill="none" stroke="var(--color-line-strong)" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
                {active ? (
                  <motion.path
                    key={`beam-${selected}`}
                    d={d}
                    fill="none"
                    stroke="var(--color-champagne)"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    vectorEffect="non-scaling-stroke"
                    initial={still ? false : { pathLength: 0, opacity: 0.9 }}
                    animate={{ pathLength: 1, opacity: 1 }}
                    transition={still ? { duration: 0.01 } : { duration: 0.55, ease: EASE }}
                  />
                ) : null}
              </g>
            );
          })}
        </svg>
        <div aria-hidden="true" className="h-full w-px bg-line-strong sm:hidden" />
        <div className="pointer-events-none absolute top-1/2 left-1/2 grid size-10 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border-2 border-champagne bg-ink text-[#f3d9a4] shadow-soft sm:top-[55.5%]">
          <Bot className="size-4" strokeWidth={1.85} aria-hidden />
        </div>
      </div>

      {/* Full-width AI Output card */}
      <div data-piece>
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={current.id}
            initial={still ? false : { opacity: 0.35, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="rounded-inner border border-line bg-raised p-4 sm:p-5"
          >
            <p className="font-mono text-[0.74rem] leading-snug text-slate">{current.input}</p>
            <p className="mt-2.5 font-display text-[1.02rem] leading-snug font-bold text-ink">{current.outputTitle}</p>
            <p className="mt-1.5 text-[0.88rem] leading-relaxed text-ink-soft">{current.outputBody}</p>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}

/* 4. Design & branding: unified mark across card, poster & social */
function DesignPreview({ still }: { still: boolean }) {
  const [medium, setMedium] = useState<"card" | "poster" | "social">("card");
  const uid = useId();

  return (
    <div className="rounded-inner bg-bg p-4 sm:p-5">
      <div data-piece className="flex flex-wrap gap-1.5">
        {(
          [
            { id: "card", label: "Visiting card" },
            { id: "poster", label: "Festival poster" },
            { id: "social", label: "Social post" },
          ] as const
        ).map((tab) => {
          const on = medium === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              aria-pressed={on}
              onClick={() => setMedium(tab.id)}
              className={cn(
                "relative min-h-11 cursor-pointer rounded-full border px-3.5 text-[0.82rem] transition lg:min-h-9",
                on ? "border-champagne font-medium text-ink" : "border-line-strong bg-raised text-ink-soft hover:text-ink",
              )}
            >
              {on ? (
                <motion.span
                  layoutId={`${uid}-medium`}
                  transition={still ? { duration: 0.01 } : PILL}
                  className="absolute inset-0 rounded-full bg-champagne-wash"
                />
              ) : null}
              <span className="relative z-10">{tab.label}</span>
            </button>
          );
        })}
      </div>

      <div data-piece className="mt-4">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={medium}
            initial={still ? false : { opacity: 0.3, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            className="rounded-inner bg-ink p-5 text-[#f7f1e6] shadow-soft"
          >
            <div className="flex items-center justify-between">
              <span className="grid size-10 place-items-center rounded-full bg-champagne font-display text-[0.95rem] font-bold text-ink">NV</span>
              <span className="font-mono text-[0.74rem] tracking-[0.08em] text-[#e6dac4] uppercase">{medium}</span>
            </div>
            <p className="mt-5 font-display text-[1.15rem] font-bold text-[#f7f1e6]">
              {medium === "card" ? "Nila Veda Organics" : medium === "poster" ? "Grand Opening This Saturday" : "Fresh Cold-Pressed Oils"}
            </p>
            <p className="mt-1 text-[0.85rem] text-[#d8cbb3]">
              {medium === "card"
                ? "Pure cold-pressed oils & spices · Chennai"
                : medium === "poster"
                  ? "Visit our new Anna Nagar store for tasting & gift packs"
                  : "Same emblem, type and warm bronze palette across every post."}
            </p>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}

/* 5. SEO optimization: what gets set up, before and after. No rankings or numbers, since nobody can promise those. */
const seoWork = [
  { what: "Map listing", before: "Not set up", after: "Set up, with hours, phone and directions" },
  { what: "Website", before: "Hard for search engines to read", after: "Easy for search engines to find and read" },
  { what: "Pages", before: "One page about everything", after: "Written around what customers search for" },
];

function SeoPreview({ still }: { still: boolean }) {
  const [done, setDone] = useState(true);
  const uid = useId();

  return (
    <div className="rounded-inner bg-bg p-4 sm:p-5">
      <div data-piece className="inline-flex rounded-full border border-line-strong bg-raised p-1">
        {[false, true].map((after) => {
          const on = done === after;
          return (
            <button
              key={String(after)}
              type="button"
              aria-pressed={on}
              onClick={() => setDone(after)}
              className={cn(
                "relative min-h-11 cursor-pointer rounded-full px-4 text-[0.82rem] transition lg:min-h-9",
                on ? "font-medium text-ink" : "text-ink-soft hover:text-ink",
              )}
            >
              {on ? (
                <motion.span
                  layoutId={`${uid}-seo`}
                  transition={still ? { duration: 0.01 } : PILL}
                  className="absolute inset-0 rounded-full bg-champagne"
                />
              ) : null}
              <span className="relative z-10">{after ? "After" : "Before"}</span>
            </button>
          );
        })}
      </div>

      <ul className="mt-4 divide-y divide-line rounded-inner bg-raised px-4">
        {seoWork.map((row) => (
          <li key={row.what} className="grid grid-cols-[20px_1fr] gap-3 py-3.5">
            <span
              aria-hidden="true"
              className={cn(
                "mt-0.5 grid size-5 place-items-center rounded-full border transition ",
                done ? "border-champagne bg-champagne text-ink" : "border-line-strong bg-bg text-slate",
              )}
            >
              {done ? <Check className="size-3" strokeWidth={2.5} /> : <Minus className="size-3" strokeWidth={2.5} />}
            </span>
            <div className="min-w-0">
              <p className="text-[0.9rem] font-medium text-ink">{row.what}</p>
              <p className="text-[0.85rem] leading-snug text-ink-soft">{done ? row.after : row.before}</p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
