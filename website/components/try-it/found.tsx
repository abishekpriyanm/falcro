"use client";

import { AnimatePresence, motion } from "motion/react";
import { Globe, MapPin, Navigation, Phone, Search } from "lucide-react";
import { initials, type Business } from "@/lib/demo";
import { useStill } from "@/lib/use-still";
import Spotlight from "../spotlight";
import { Motif } from "./business-art";
import { SampleNote, StageHead } from "./stage-head";
import { EASE } from "@/lib/motion";

/*
  Stage 1 ("Get discovered"): a phone-style local search result beside a matching visiting card and social post.
  Names and initials update immediately without animation so typing feels direct; switching business types transitions smoothly.
*/
export default function Found({ b, name }: { b: Business; name: string }) {
  const monogram = initials(name) || "S";
  const still = useStill();

  return (
    <article className="flex min-w-0 flex-col border-t border-line-strong pt-6">
      <StageHead n={1} name="Get discovered">People nearby search. Your business is there, and looks the same everywhere they see it.</StageHead>

      <figure className="mt-5 flex min-w-0 flex-1 flex-col justify-between">
        <SampleNote>A local search, a visiting card and a social post. Not a real ranking: your position depends on your area and competition.</SampleNote>
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={b.id}
            aria-hidden="true"
            initial={still ? false : { opacity: 0.35, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={still ? { opacity: 0 } : { opacity: 0, y: -4 }}
            transition={still ? { duration: 0.01 } : { duration: 0.22, ease: EASE }}
            className="grid min-w-0 gap-5 lg:grid-cols-[1.12fr_1fr] lg:items-stretch"
          >
            {/* Phone-style local search result */}
            <Spotlight className="flex min-w-0 flex-col justify-between rounded-card border border-line-strong bg-raised p-4 shadow-soft sm:p-5">
              <div className="relative z-10 min-w-0">
                <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-line-strong" />
                <div className="flex min-w-0 items-center gap-2.5 rounded-full bg-surface px-3.5 py-2.5">
                  <Search className="size-4 shrink-0 text-champagne-ink" strokeWidth={2} />
                  <span className="min-w-0 truncate text-[14px] text-ink">{b.search}</span>
                </div>

                <div className="mt-3.5 min-w-0 rounded-inner bg-champagne-wash/55 p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <p className="font-display text-[17px] leading-snug font-bold [overflow-wrap:anywhere] text-ink">{name}</p>
                      <p className="mt-1 text-[13.5px] text-ink-soft">{b.kind}</p>
                    </div>
                    <span className="grid size-9 shrink-0 place-items-center rounded-full bg-raised text-champagne-ink">
                      <MapPin className="size-4" strokeWidth={2} />
                    </span>
                  </div>

                  <div className="mt-3.5 flex flex-wrap gap-2 border-t border-line pt-3">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-champagne px-3 py-1.5 text-[13px] font-medium text-ink">
                      <Phone className="size-3.5" strokeWidth={2} />
                      Call
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-raised px-3 py-1.5 text-[13px] font-medium text-ink">
                      <Navigation className="size-3.5 text-champagne-ink" strokeWidth={2} />
                      Directions
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-raised px-3 py-1.5 text-[13px] font-medium text-ink">
                      <Globe className="size-3.5 text-champagne-ink" strokeWidth={2} />
                      Website
                    </span>
                  </div>
                </div>
              </div>

              <div className="relative z-10 mt-3 space-y-2 rounded-inner bg-surface/65 p-3">
                <div className="h-2.5 w-2/5 rounded-full bg-line-strong/75" />
                <div className="h-2 w-3/4 rounded-full bg-line" />
              </div>
            </Spotlight>

            {/* Matching visiting card and social post */}
            <div className="flex min-w-0 flex-col justify-between gap-4">
              <div className="relative min-w-0 overflow-hidden rounded-card bg-ink p-5 text-[#f7f1e6] shadow-soft transition-transform duration-300 ease-out-quart hover:-translate-y-0.5 sm:p-6">
                <span className="pointer-events-none absolute -top-10 -right-10 size-28 rounded-full border border-champagne/25" />
                <div className="relative flex items-center justify-between gap-3">
                  <span className="grid size-10 shrink-0 place-items-center rounded-full bg-champagne font-display text-[14px] font-bold tracking-tight text-ink">
                    {monogram}
                  </span>
                  <div className="flex items-center gap-2">
                    <Motif id={b.id} dark />
                    <span className="font-mono text-[13px] tracking-[0.06em] text-[#e6dac4] uppercase">Visiting card</span>
                  </div>
                </div>
                <div className="relative mt-6 min-w-0">
                  <p className="font-display text-[17px] leading-snug font-bold [overflow-wrap:anywhere] text-[#f7f1e6]">{name}</p>
                  <p className="mt-1 text-[13.5px] leading-snug text-[#d8cbb3]">{b.tagline}</p>
                </div>
              </div>

              <Spotlight className="flex min-w-0 flex-1 flex-col justify-between rounded-card border border-line-strong bg-raised p-4 shadow-soft sm:p-5">
                <div className="relative z-10 flex min-w-0 items-center gap-2.5">
                  <span className="grid size-8 shrink-0 place-items-center rounded-full bg-ink font-display text-[13px] font-bold text-[#f3d9a4]">
                    {monogram}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-display text-[14px] font-bold text-ink">{name}</p>
                    <p className="text-[13px] text-slate">Social post</p>
                  </div>
                </div>

                <div className="relative z-10 mt-3 flex min-w-0 items-center gap-3 rounded-inner bg-champagne-wash px-3.5 py-3">
                  <span className="grid size-11 shrink-0 place-items-center rounded-[6px] bg-raised">
                    <Motif id={b.id} />
                  </span>
                  <p className="min-w-0 flex-1 font-display text-[15px] leading-snug font-bold text-ink">{b.post}</p>
                </div>

                <div className="relative z-10 mt-3 flex items-center gap-2 pt-0.5">
                  {["#16181b", "#c68b40", "#f3e6cf"].map((c) => (
                    <span key={c} className="size-4 shrink-0 rounded-full border border-line-strong" style={{ background: c }} />
                  ))}
                  <span className="ml-1 text-[13px] text-slate">One matching look</span>
                </div>
              </Spotlight>
            </div>
          </motion.div>
        </AnimatePresence>
      </figure>
    </article>
  );
}
