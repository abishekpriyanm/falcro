"use client";

import { useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { AnimatePresence, motion, useMotionValue, useSpring } from "motion/react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useStill } from "@/lib/use-still";
import { cn } from "@/lib/utils";
import Spotlight from "./spotlight";

gsap.registerPlugin(useGSAP, ScrollTrigger);

type Step = { name: string; body: string };

/*
  The six steps on one gold wave. Every step starts visible (never trapped at opacity: 0);
  the wave fills with gold as the reader scrolls, and pointing at or choosing a step moves it there.
*/

const W = 1200;
const H = 90;
const HIGH = 22;
const LOW = 62;

const NODE =
  "grid size-9 place-items-center rounded-full border font-medium tabular transition-[background-color,border-color,color,transform,box-shadow] ease-out-quart";

function wave() {
  const xs = Array.from({ length: 6 }, (_, i) => ((i + 0.5) / 6) * W);
  const ys = xs.map((_, i) => (i % 2 === 0 ? HIGH : LOW));
  let d = `M 0 ${(ys[0] + ys[1]) / 2 - 6} C ${xs[0] * 0.5} ${ys[0]}, ${xs[0] * 0.6} ${ys[0]}, ${xs[0]} ${ys[0]}`;
  for (let i = 1; i < 6; i++) {
    const mid = (xs[i] - xs[i - 1]) / 2;
    d += ` C ${xs[i - 1] + mid} ${ys[i - 1]}, ${xs[i] - mid} ${ys[i]}, ${xs[i]} ${ys[i]}`;
  }
  d += ` C ${xs[5] + 60} ${ys[5]}, ${W - 40} ${(ys[4] + ys[5]) / 2 + 6}, ${W} ${(ys[4] + ys[5]) / 2 + 6}`;
  return d;
}

const WAVE_PATH = wave();
const PROGRESS_TARGETS = [0.1, 0.27, 0.44, 0.61, 0.78, 1];

export default function Process({ steps }: { steps: Step[] }) {
  const [active, setActive] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  // how much of the wave is gold: the scroll fills it, and choosing a step moves it there
  const fill = useMotionValue(PROGRESS_TARGETS[0]);
  const soft = useSpring(fill, { stiffness: 140, damping: 26 });
  const still = useStill();
  const current = steps[active] ?? steps[0];

  const pick = (i: number) => {
    setActive(i);
    fill.set(PROGRESS_TARGETS[i] ?? 1);
  };
  const move = (dir: -1 | 1) => pick((active + dir + steps.length) % steps.length);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      const follow = (trigger: string, start: string, end: string) =>
        ScrollTrigger.create({
          trigger,
          start,
          end,
          onUpdate: ({ progress }) => {
            const at = PROGRESS_TARGETS[0] + progress * (1 - PROGRESS_TARGETS[0]);
            fill.set(at);
            setActive(Math.max(0, PROGRESS_TARGETS.findLastIndex((t) => t <= at + 0.015)));
          },
        });
      mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => void follow("[data-wave]", "top 82%", "top 26%"));
      mm.add("(max-width: 1023px) and (prefers-reduced-motion: no-preference)", () => void follow("[data-steps]", "top 68%", "bottom 62%"));
    },
    { scope: root },
  );

  return (
    <div ref={root}>
      {/* desktop */}
      <div className="relative hidden pt-4 lg:block">
        <svg data-wave viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="block h-[90px] w-full overflow-visible" aria-hidden="true">
          <defs>
            <linearGradient id="wave-gold-track" x1="0" x2="1" y1="0" y2="0">
              <stop offset="0" stopColor="#c68b40" stopOpacity="0" />
              <stop offset="0.08" stopColor="#c68b40" stopOpacity="0.28" />
              <stop offset="0.92" stopColor="#b47a32" stopOpacity="0.28" />
              <stop offset="1" stopColor="#b47a32" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="wave-gold-active" x1="0" x2="1" y1="0" y2="0">
              <stop offset="0" stopColor="#c68b40" stopOpacity="0.2" />
              <stop offset="0.1" stopColor="#c68b40" />
              <stop offset="0.5" stopColor="#e0b46e" />
              <stop offset="1" stopColor="#a8722f" />
            </linearGradient>
          </defs>
          <path d={WAVE_PATH} fill="none" stroke="url(#wave-gold-track)" strokeWidth="2.25" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
          <motion.path
            d={WAVE_PATH}
            fill="none"
            stroke="url(#wave-gold-active)"
            strokeWidth="2.75"
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
            style={{ pathLength: still ? fill : soft }}
          />
        </svg>

        <ol className="grid grid-cols-6">
          {steps.map((s, i) => {
            const reached = i <= active;
            const selected = i === active;
            return (
              <li key={s.name} className="relative px-2 text-center">
                <button
                  type="button"
                  aria-pressed={selected}
                  onClick={() => pick(i)}
                  // only a real movement: the page scrolling under a resting pointer must not choose a step
                  onMouseMove={(e) => {
                    if (i !== active && (e.movementX || e.movementY)) pick(i);
                  }}
                  className="group relative flex w-full cursor-pointer flex-col items-center rounded-inner px-1 py-2 outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
                >
                  {/* the node sits on the wave above its label */}
                  <span
                    aria-hidden="true"
                    className={cn(
                      "absolute left-1/2 -translate-x-1/2",
                      NODE,
                      selected
                        ? "scale-115 border-champagne bg-champagne text-ink shadow-[0_8px_18px_-8px_rgb(138_95_36/0.65)]"
                        : reached
                          ? "border-champagne bg-champagne-wash text-champagne-ink"
                          : "border-champagne/60 bg-raised text-champagne-ink group-hover:border-champagne group-hover:bg-champagne-wash",
                    )}
                    style={{ top: `${(i % 2 === 0 ? HIGH : LOW) - 18 - H}px` }}
                  >
                    {i + 1}
                  </span>
                  <h3
                    className={cn(
                      "mt-5 text-[1.15rem] leading-snug whitespace-nowrap transition",
                      selected ? "text-ink" : "text-ink-soft group-hover:text-ink",
                    )}
                  >
                    <span className="sr-only">{i + 1}. </span>
                    {s.name}
                  </h3>
                  <p className="mx-auto mt-1.5 max-w-[22ch] text-[0.95rem] leading-normal text-ink-soft">{s.body}</p>
                </button>
              </li>
            );
          })}
        </ol>

        {/* Interactive step focus bar */}
        <Spotlight className="mt-8 rounded-card border border-line bg-raised px-6 py-4 shadow-soft">
          <div className="relative z-10 flex items-center justify-between gap-6">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={current.name}
                initial={still ? false : { opacity: 0.35, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="flex min-w-0 items-center gap-4"
              >
                <span className="inline-flex shrink-0 items-center rounded-full bg-champagne-wash px-3 py-1 font-mono text-[0.82rem] font-medium text-champagne-ink tabular">
                  Step {active + 1} of {steps.length}
                </span>
                <p className="truncate font-display text-[1.08rem] font-bold text-ink">{current.name}</p>
                <p className="truncate text-[0.98rem] text-ink-soft">{current.body}</p>
              </motion.div>
            </AnimatePresence>
            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                onClick={() => move(-1)}
                aria-label="Previous step"
                className="grid size-10 cursor-pointer place-items-center rounded-full border border-line-strong bg-bg text-ink transition hover:border-champagne hover:bg-champagne-wash"
              >
                <ArrowLeft className="size-4" strokeWidth={1.75} aria-hidden />
              </button>
              <button
                type="button"
                onClick={() => move(1)}
                aria-label="Next step"
                className="grid size-10 cursor-pointer place-items-center rounded-full border border-line-strong bg-bg text-ink transition hover:border-champagne hover:bg-champagne-wash"
              >
                <ArrowRight className="size-4" strokeWidth={1.75} aria-hidden />
              </button>
            </div>
          </div>
        </Spotlight>
      </div>

      {/* below 1024px */}
      <ol data-steps className="relative grid gap-6 pl-[3.25rem] lg:hidden">
        <span aria-hidden className="absolute top-2 bottom-2 left-[18px] w-px bg-champagne/30" />
        <motion.span
          aria-hidden
          style={{ scaleY: still ? fill : soft }}
          className="absolute top-2 bottom-2 left-[18px] w-[2px] origin-top bg-champagne"
        />
        {steps.map((s, i) => {
          const selected = i === active;
          const reached = i <= active;
          return (
            <li key={s.name} className="relative">
              <button
                type="button"
                aria-pressed={selected}
                onClick={() => pick(i)}
                className={cn(
                  "block w-full cursor-pointer rounded-inner px-3.5 py-2.5 text-left transition-[background-color,box-shadow] ease-out-quart",
                  selected ? "bg-raised shadow-soft" : "hover:bg-raised/60",
                )}
              >
                <span
                  aria-hidden
                  className={cn(
                    "absolute top-2 -left-[3.25rem]",
                    NODE,
                    selected
                      ? "border-champagne bg-champagne text-ink"
                      : reached
                        ? "border-champagne bg-champagne-wash text-champagne-ink"
                        : "border-champagne/60 bg-raised text-champagne-ink",
                  )}
                >
                  {i + 1}
                </span>
                <h3 className="text-[1.15rem] leading-snug text-ink">
                  <span className="sr-only">{i + 1}. </span>
                  {s.name}
                </h3>
                <p className="mt-1 text-ink-soft">{s.body}</p>
              </button>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
