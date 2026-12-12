"use client";

import { useEffect, useState } from "react";
import { ArrowRight, Check } from "lucide-react";
import { services, type Service } from "@/lib/content";
import { scrollToId } from "@/lib/scroll";
import { cn } from "@/lib/utils";
import { SERVICE_EVENT } from "./quote-form";
import { OPEN_SERVICE_EVENT } from "./nav";
import { Reveal } from "./reveal";
import { vignettes } from "./vignettes";

/*
  The services, told as one story: a customer finds a business, trusts it, gets in touch, orders, and the owner
  runs it. Each chapter is one service at the step where it helps, with a picture of what the customer gets.
  Desktop: a rail on the left keeps the whole path in view and lights the chapter you are reading.
*/

// services are already in story order
const chapters = services;

function QuoteLink({ s }: { s: Service }) {
  return (
    <a
      href={`?service=${s.id}#quote`}
      onClick={(e) => {
        e.preventDefault();
        window.dispatchEvent(new CustomEvent(SERVICE_EVENT, { detail: s.id }));
        history.replaceState(null, "", `?service=${s.id}#quote`);
        scrollToId("quote");
      }}
      className="group/link inline-flex min-h-11 items-center gap-1.5 font-medium text-ink underline decoration-champagne decoration-1 underline-offset-[0.3em] transition-colors hover:text-champagne-ink"
    >
      {s.quoteLabel}
      <ArrowRight className="size-4 transition-transform duration-300 ease-out-quart group-hover/link:translate-x-0.5" strokeWidth={1.75} aria-hidden />
    </a>
  );
}

function Chapter({ s, i }: { s: Service; i: number }) {
  const Picture = vignettes[s.id];
  return (
    <article id={`svc-${s.id}`} aria-labelledby={`svc-${s.id}-h`} className="scroll-mt-28 border-t border-line py-14 first:border-t-0 first:pt-0 sm:py-16">
      {/* below xl: scene, picture, what you get, stacked. xl: scene beside picture, the box across the full width under both. */}
      <Reveal className="grid gap-8 xl:grid-cols-[minmax(0,1fr)_minmax(0,0.92fr)] xl:items-center xl:gap-x-14 xl:gap-y-8">
        <div>
          {/* on phones there is no rail, so the step is named here */}
          <p className="mb-4 flex items-center gap-2.5 text-[0.9rem] text-slate lg:hidden">
            <span className="grid size-6 place-items-center rounded-full border border-champagne text-[0.75rem] font-medium text-champagne-ink tabular">{i + 1}</span>
            {s.story.stage}
          </p>
          <h3 id={`svc-${s.id}-h`} className="max-w-[34ch] text-[clamp(1.55rem,2.4vw,2.05rem)] leading-[1.16] text-ink">
            {s.story.title}
          </h3>
          <p className="mt-4 max-w-[52ch] text-[1.05rem] leading-relaxed text-ink-soft">{s.story.body}</p>
        </div>
        <div className="max-w-[36rem] xl:max-w-none">
          <Picture />
        </div>
        <div className="xl:col-span-2">
          <div className="rounded-card bg-surface p-5 sm:p-6">
            <p className="font-display text-[1rem] font-bold text-ink">{s.name}</p>
            <ul className="mt-3 grid gap-2 xl:block xl:columns-2 xl:gap-x-10 xl:space-y-0 [&>li]:xl:mb-2 [&>li]:xl:break-inside-avoid">
              {s.points.map((p) => (
                <li key={p} className="grid grid-cols-[18px_1fr] gap-2.5 text-[0.95rem] text-ink-soft">
                  <Check className="mt-[0.28em] size-[18px] text-champagne-ink" strokeWidth={2} aria-hidden />
                  <span>{p}</span>
                </li>
              ))}
            </ul>
            <p className="mt-4 border-t border-line pt-4 text-[0.92rem] text-ink-soft">
              <span className="font-medium text-ink">Good for: </span>
              {s.story.goodFor}
            </p>
          </div>
          <div className="mt-4">
            <QuoteLink s={s} />
          </div>
        </div>
      </Reveal>
    </article>
  );
}

export default function Journey() {
  const [active, setActive] = useState(0);

  // light the chapter that sits in the middle band of the screen
  useEffect(() => {
    const els = chapters.map((s) => document.getElementById(`svc-${s.id}`));
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(els.indexOf(e.target as HTMLElement));
      },
      { rootMargin: "-40% 0px -55% 0px" },
    );
    els.forEach((el) => el && io.observe(el));
    const onOpen = (e: Event) => scrollToId(`svc-${(e as CustomEvent<string>).detail}`);
    window.addEventListener(OPEN_SERVICE_EVENT, onOpen);
    return () => {
      io.disconnect();
      window.removeEventListener(OPEN_SERVICE_EVENT, onOpen);
    };
  }, []);

  return (
    <div className="grid gap-10 lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-8 xl:grid-cols-[15rem_minmax(0,1fr)] xl:gap-12">
      {/* the path, always in view on desktop */}
      <nav aria-label="The story, step by step" className="hidden lg:block">
        <ol className="sticky top-28 grid">
          {chapters.map((s, i) => {
            const on = i === active;
            const done = i < active;
            return (
              <li key={s.id} className="relative pb-7 pl-10 last:pb-0">
                {i < chapters.length - 1 ? (
                  <span aria-hidden className="absolute top-7 bottom-0 left-[13px] w-px bg-line">
                    <span className={cn("absolute inset-x-0 top-0 bg-champagne transition-[height] duration-700 ease-out-expo", done ? "h-full" : "h-0")} />
                  </span>
                ) : null}
                <span
                  aria-hidden
                  className={cn(
                    "absolute top-0 left-0 grid size-[27px] place-items-center rounded-full border text-[0.78rem] font-medium tabular transition-[background-color,border-color,color,box-shadow] duration-500",
                    on
                      ? "border-champagne bg-champagne text-ink shadow-[0_0_0_5px_rgb(198_139_64/0.15)]"
                      : done
                        ? "border-champagne bg-bg text-champagne-ink"
                        : "border-line-strong bg-bg text-slate",
                  )}
                >
                  {i + 1}
                </span>
                <a
                  href={`#svc-${s.id}`}
                  aria-current={on ? "step" : undefined}
                  onClick={(e) => {
                    e.preventDefault();
                    scrollToId(`svc-${s.id}`);
                  }}
                  className="group block"
                >
                  <span className={cn("block text-[0.95rem] leading-tight transition-colors duration-300", on ? "font-medium text-ink" : "text-ink-soft group-hover:text-ink")}>
                    {s.story.stage}
                  </span>
                  <span className={cn("mt-1 block text-[0.85rem] transition-colors duration-300", on ? "text-champagne-ink" : "text-slate")}>{s.name}</span>
                </a>
              </li>
            );
          })}
        </ol>
      </nav>

      <div>
        {chapters.map((s, i) => (
          <Chapter key={s.id} s={s} i={i} />
        ))}
      </div>
    </div>
  );
}
