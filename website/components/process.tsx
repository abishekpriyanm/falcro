"use client";

import { motion, useReducedMotion } from "motion/react";
import { staggerItem } from "./reveal";

type Step = { name: string; body: string };

/*
  The six steps on one gold wave. Desktop: the wave runs left to right through six nodes, high and low in turn;
  it draws itself once when it scrolls into view.
  Below 1024px: the same steps down a single gold line.
*/

const W = 1200;
const H = 90;
const HIGH = 22;
const LOW = 62;

// a smooth path through the node centres, flat at each node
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

export default function Process({ steps }: { steps: Step[] }) {
  const reduce = useReducedMotion();
  const draw = reduce
    ? {}
    : {
        initial: { pathLength: 0 },
        whileInView: { pathLength: 1 },
        viewport: { once: true, margin: "-15% 0px" },
      };

  return (
    <>
      {/* desktop */}
      <div className="relative hidden pt-4 lg:block">
        <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="block h-[90px] w-full overflow-visible" aria-hidden="true">
          <defs>
            <linearGradient id="wave-gold" x1="0" x2="1" y1="0" y2="0">
              <stop offset="0" stopColor="#c68b40" stopOpacity="0" />
              <stop offset="0.08" stopColor="#c68b40" />
              <stop offset="0.5" stopColor="#e0b46e" />
              <stop offset="0.92" stopColor="#b47a32" />
              <stop offset="1" stopColor="#b47a32" stopOpacity="0" />
            </linearGradient>
          </defs>
          <motion.path d={wave()} fill="none" stroke="url(#wave-gold)" strokeWidth="2.25" strokeLinecap="round" vectorEffect="non-scaling-stroke" {...draw} transition={{ duration: 1.8, ease: [0.16, 1, 0.3, 1] }} />
        </svg>

        <motion.ol
          data-reveal
          className="grid grid-cols-6"
          initial={reduce ? false : "hidden"}
          whileInView="show"
          viewport={{ once: true, margin: "-15% 0px" }}
          variants={{ hidden: {}, show: { transition: { staggerChildren: 0.12, delayChildren: 0.2 } } }}
        >
          {steps.map((s, i) => (
            <motion.li key={s.name} variants={staggerItem} className="group relative px-2 text-center">
              {/* the node sits on the wave above its label */}
              <span
                aria-hidden="true"
                className="absolute left-1/2 grid size-[26px] -translate-x-1/2 place-items-center rounded-full border-2 border-champagne bg-bg shadow-[0_0_0_5px_rgb(198_139_64/0.12),0_4px_12px_-4px_rgb(138_95_36/0.5)] transition-transform duration-300 ease-out-quart group-hover:scale-110"
                style={{ top: `${(i % 2 === 0 ? HIGH : LOW) - 13 - H}px` }}
              >
                <span className="size-2.5 rounded-full bg-champagne" />
              </span>
              <h3 className="mt-6 font-display text-[1rem] font-bold whitespace-nowrap text-ink">
                {i + 1}. {s.name}
              </h3>
              <p className="mx-auto mt-1.5 max-w-[22ch] text-[0.9rem] leading-snug text-ink-soft">{s.body}</p>
            </motion.li>
          ))}
        </motion.ol>
      </div>

      {/* below 1024px */}
      <ol className="relative grid gap-8 pl-12 lg:hidden">
        <span aria-hidden className="absolute top-2 bottom-2 left-[12px] w-px bg-gradient-to-b from-champagne/0 via-champagne to-champagne/0" />
        {steps.map((s, i) => (
          <li key={s.name} className="relative">
            <span
              aria-hidden
              className="absolute top-0 -left-12 grid size-[25px] place-items-center rounded-full border-2 border-champagne bg-bg shadow-[0_0_0_5px_rgb(198_139_64/0.12)]"
            >
              <span className="size-2 rounded-full bg-champagne" />
            </span>
            <h3 className="font-display text-[1rem] font-bold text-ink">
              {i + 1}. {s.name}
            </h3>
            <p className="mt-1 text-ink-soft">{s.body}</p>
          </li>
        ))}
      </ol>
    </>
  );
}
