"use client";

import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from "motion/react";

// After React Bits' ScrollReveal: the statement lights up word by word as it scrolls through the screen.
// Words start in slate (still readable, 5.2:1 on pearl) and settle in navy; `strong` words settle in champagne-ink.
type Part = { text: string; strong?: boolean };

function Word({ word, strong, progress, range }: { word: string; strong?: boolean; progress: MotionValue<number>; range: [number, number] }) {
  const color = useTransform(progress, range, ["#5b6b82", strong ? "#7c5e2c" : "#0e1a2b"]);
  return (
    <motion.span style={{ color }} className={strong ? "font-medium" : undefined}>
      {word}{" "}
    </motion.span>
  );
}

export default function ScrollRevealText({ parts, className }: { parts: Part[]; className?: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.9", "center 0.55"] });
  const words = parts.flatMap((p) => p.text.split(/\s+/).filter(Boolean).map((w) => ({ w, strong: p.strong })));

  if (reduce) {
    return (
      <p ref={ref} className={className}>
        {parts.map((p, i) => (p.strong ? <strong key={i} className="font-medium text-champagne-ink">{p.text} </strong> : <span key={i}>{p.text} </span>))}
      </p>
    );
  }
  return (
    <p ref={ref} className={className}>
      {words.map(({ w, strong }, i) => (
        <Word key={i} word={w} strong={strong} progress={scrollYProgress} range={[i / words.length, Math.min(1, (i + 2) / words.length)]} />
      ))}
    </p>
  );
}
