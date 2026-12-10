"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { ArrowRight, Check, Globe, Palette, MapPin, Smartphone, Sparkles, type LucideIcon } from "lucide-react";
import { services, type Service } from "@/lib/content";
import { scrollToId } from "@/lib/scroll";
import { cn } from "@/lib/utils";
import SpotlightCard from "./spotlight-card";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "./ui/accordion";
import { SERVICE_EVENT } from "./quote-form";
import { OPEN_SERVICE_EVENT } from "./nav";

// The AI diagram is decoration with its own measuring code, so it loads after the page.
const AiFlow = dynamic(() => import("./ai-flow"), { ssr: false, loading: () => <div className="h-[260px]" /> });

const icons: Record<string, LucideIcon> = { websites: Globe, apps: Smartphone, design: Palette, ai: Sparkles, seo: MapPin };

function QuoteLink({ s, className }: { s: Service; className?: string }) {
  return (
    <a
      href={`?service=${s.id}#quote`}
      onClick={(e) => {
        e.preventDefault();
        window.dispatchEvent(new CustomEvent(SERVICE_EVENT, { detail: s.id }));
        history.replaceState(null, "", `?service=${s.id}#quote`);
        scrollToId("quote");
      }}
      className={cn(
        "group/link inline-flex min-h-11 items-center gap-1.5 text-[0.95rem] font-medium text-ink underline decoration-champagne decoration-1 underline-offset-[0.3em] transition-colors hover:text-champagne-ink",
        className,
      )}
    >
      {s.quoteLabel}
      <ArrowRight className="size-4 transition-transform duration-300 ease-out-quart group-hover/link:translate-x-0.5" strokeWidth={1.75} aria-hidden />
    </a>
  );
}

function Points({ s }: { s: Service }) {
  return (
    <ul className="grid gap-2.5">
      {s.points.map((p) => (
        <li key={p} className="grid grid-cols-[18px_1fr] gap-3 text-ink-soft">
          <Check className="mt-[0.3em] size-[18px] text-champagne-ink" strokeWidth={1.75} aria-hidden />
          <span>{p}</span>
        </li>
      ))}
    </ul>
  );
}

function GoodFor({ s }: { s: Service }) {
  return (
    <p className="text-sm text-slate">
      <span className="font-medium text-ink">Good for: </span>
      {s.goodFor}
    </p>
  );
}

function Card({ s, className }: { s: Service; className?: string }) {
  const Icon = icons[s.id];
  return (
    <SpotlightCard as="article" id={`svc-${s.id}`} className={cn("flex scroll-mt-24 flex-col gap-6 p-8 xl:p-10", className)}>
      <div className="grid gap-3">
        <span className="grid size-11 place-items-center rounded-full border border-line-strong bg-bg text-ink">
          <Icon className="size-5" strokeWidth={1.5} aria-hidden />
        </span>
        <h3 className="mt-3 text-[1.75rem] leading-[1.15] text-ink">{s.name}</h3>
        <p className="text-[1.05rem] text-ink-soft">{s.headline}</p>
      </div>
      <Points s={s} />
      <div className="mt-auto grid gap-5 border-t border-line pt-5">
        <GoodFor s={s} />
        <QuoteLink s={s} />
      </div>
    </SpotlightCard>
  );
}

function AiCard({ s }: { s: Service }) {
  const Icon = icons[s.id];
  return (
    <SpotlightCard as="article" id={`svc-${s.id}`} className="grid scroll-mt-24 gap-10 p-8 lg:col-span-2 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:items-center xl:p-10">
      <div className="flex flex-col gap-6">
        <div className="grid gap-3">
          <span className="grid size-11 place-items-center rounded-full border border-champagne bg-champagne-wash text-ink">
            <Icon className="size-5" strokeWidth={1.5} aria-hidden />
          </span>
          <h3 className="mt-3 text-[1.75rem] leading-[1.15] text-ink">{s.name}</h3>
          <p className="text-[1.05rem] text-ink-soft">{s.headline}</p>
        </div>
        <Points s={s} />
        <div className="grid gap-5 border-t border-line pt-5">
          <GoodFor s={s} />
          <QuoteLink s={s} />
        </div>
      </div>
      <div className="rounded-[12px] border border-line bg-bg px-4 py-8 sm:px-8">
        <AiFlow />
      </div>
    </SpotlightCard>
  );
}

export default function Services() {
  const by = (id: string) => services.find((s) => s.id === id)!;
  const [open, setOpen] = useState("websites");

  // On phones the cards are hidden, so a link to #svc-<id> opens that service in the accordion instead.
  // The phone menu sends OPEN_SERVICE_EVENT after its sheet has closed; on desktop it simply scrolls to the card.
  useEffect(() => {
    const open = (id: string) => {
      if (window.matchMedia("(min-width: 1024px)").matches) return scrollToId(`svc-${id}`);
      setOpen(id);
      setTimeout(() => scrollToId(`svc-${id}-sm`), 340); // after the accordion has finished resizing
    };
    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest<HTMLAnchorElement>('a[href^="#svc-"]');
      if (!a || a.closest("[role=dialog]") || window.matchMedia("(min-width: 1024px)").matches) return;
      e.preventDefault();
      open(a.getAttribute("href")!.slice(5));
    };
    const onEvent = (e: Event) => open((e as CustomEvent<string>).detail);
    document.addEventListener("click", onClick);
    window.addEventListener(OPEN_SERVICE_EVENT, onEvent);
    return () => {
      document.removeEventListener("click", onClick);
      window.removeEventListener(OPEN_SERVICE_EVENT, onEvent);
    };
  }, []);

  return (
    <>
      {/* phones: an accordion, so five services do not become five screens of scrolling */}
      <Accordion type="single" collapsible value={open} onValueChange={setOpen} className="border-t border-line lg:hidden">
        {services.map((s) => {
          const Icon = icons[s.id];
          return (
            <AccordionItem key={s.id} value={s.id} id={`svc-${s.id}-sm`} className="scroll-mt-24">
              <AccordionTrigger>
                <span className="flex items-center gap-4">
                  <Icon className="size-5 shrink-0 text-champagne-ink" strokeWidth={1.5} aria-hidden />
                  <span className="font-display text-[1.35rem] leading-tight tracking-[-0.02em] text-ink">{s.name}</span>
                </span>
              </AccordionTrigger>
              <AccordionContent className="grid gap-5">
                <div className="grid gap-5 pl-9">
                  <p className="text-[1.05rem] text-ink">{s.headline}</p>
                  <Points s={s} />
                </div>
                {s.id === "ai" && (
                  <div className="rounded-[12px] border border-line bg-bg px-2 py-5">
                    <AiFlow />
                  </div>
                )}
                <div className="grid gap-3 pl-9">
                  <GoodFor s={s} />
                  <QuoteLink s={s} />
                </div>
              </AccordionContent>
            </AccordionItem>
          );
        })}
      </Accordion>

      {/* desktop: a bento of spotlight cards, AI given the full row for its diagram */}
      <div className="hidden gap-5 lg:grid lg:grid-cols-2">
        <Card s={by("websites")} />
        <Card s={by("apps")} />
        <AiCard s={by("ai")} />
        <Card s={by("design")} />
        <Card s={by("seo")} />
      </div>
    </>
  );
}
