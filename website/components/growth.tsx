"use client";

import { useEffect, useRef, useState } from "react";
import { Check, PackageOpen, Search, type LucideIcon } from "lucide-react";
import { growth, services } from "@/lib/content";
import { useStill } from "@/lib/use-still";
import { cn } from "@/lib/utils";

const icons: LucideIcon[] = [Search, Check, PackageOpen];

/*
  How the services work together, in three stages, with one bakery as the running example.
  The gold thread draws across stages on scroll (CSS view timeline where supported, IntersectionObserver fallback
  otherwise) and lights up dynamically as the reader hovers or taps each stage.
*/
export default function Growth() {
  const [active, setActive] = useState<number | null>(null);
  const [revealed, setRevealed] = useState(true);
  const listRef = useRef<HTMLOListElement>(null);
  const still = useStill();

  useEffect(() => {
    if (still) {
      setRevealed(true);
      return;
    }
    const supportsScrollTimeline =
      typeof CSS !== "undefined" && CSS.supports("(animation-timeline: view()) and (animation-range: entry)");
    if (supportsScrollTimeline || !listRef.current) return;

    setRevealed(false);
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setRevealed(true);
          io.disconnect();
        }
      },
      { threshold: 0.2 },
    );
    io.observe(listRef.current);
    return () => io.disconnect();
  }, [still]);

  return (
    <ol ref={listRef} className="grid gap-12 lg:grid-cols-3 lg:gap-8">
      {growth.map((g, i) => {
        const Icon = icons[i];
        const highlighted = active !== null && i <= active;
        const focused = active === i;

        return (
          <li
            key={g.stage}
            onPointerEnter={() => setActive(i)}
            onPointerLeave={() => setActive(null)}
            onFocus={() => setActive(i)}
            onBlur={() => setActive(null)}
            className="group relative flex flex-col"
          >
            <h3 className="text-[clamp(1.4rem,2.2vw,1.75rem)] leading-[1.15] tracking-[-0.025em] text-ink">{g.stage}</h3>
            <p className="mt-2 max-w-[34ch] text-[1.08rem] text-ink lg:min-h-[3.4rem]">{g.body}</p>
            <div className="relative mt-6 sm:max-lg:max-w-[28rem]">
              {/* the thread to the next stage, and off the edge of the page after the last */}
              <span
                aria-hidden="true"
                style={{
                  ["--i" as string]: i,
                  transform: revealed ? "scaleX(1)" : "scaleX(0)",
                  transitionDelay: `${i * 120}ms`,
                }}
                className={cn(
                  "thread absolute top-1/2 left-1/2 hidden h-0.5 origin-left transition-[transform,background-color] duration-500 ease-out-expo lg:block",
                  highlighted ? "bg-ink" : "bg-champagne",
                  i < growth.length - 1 ? "w-[calc(100%+2rem)]" : "w-screen",
                )}
              />
              <div
                aria-hidden="true"
                className={cn(
                  "relative flex items-center gap-3 rounded-inner bg-raised py-3.5 pr-4 pl-3.5 transition-[transform,box-shadow] duration-300 ease-out-quart",
                  focused ? "-translate-y-1 shadow-lift" : "shadow-soft",
                )}
              >
                <span
                  className={cn(
                    "grid size-9 shrink-0 place-items-center rounded-full transition-colors duration-250",
                    focused ? "bg-ink text-[#f3d9a4]" : "bg-champagne text-ink",
                  )}
                >
                  <Icon className="size-[18px]" strokeWidth={1.75} />
                </span>
                <span className="grid min-w-0 leading-snug">
                  <span className="text-[0.9rem] text-ink-soft">{g.picture.label}</span>
                  <span className="font-display font-bold tracking-[-0.01em] text-ink">{g.picture.value}</span>
                </span>
              </div>
            </div>
            <p className="mt-5 mb-3 max-w-[42ch] text-ink-soft">{g.example}</p>
            <p className="mt-auto flex flex-wrap gap-x-4 text-[0.95rem]">
              {g.services.map((id) => (
                <a
                  key={id}
                  href={`#svc-${id}`}
                  className="inline-flex min-h-11 items-center font-medium text-ink underline decoration-ink/35 underline-offset-[0.3em] transition-colors hover:decoration-ink"
                >
                  {services.find((s) => s.id === id)!.name}
                </a>
              ))}
            </p>
          </li>
        );
      })}
    </ol>
  );
}
