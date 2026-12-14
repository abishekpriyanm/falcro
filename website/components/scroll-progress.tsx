"use client";

import { motion, useScroll, useSpring } from "motion/react";
import { useStill } from "@/lib/use-still";

/*
  Thin bronze hairline pinned to the top edge of the viewport so long-page scroll depth reads at a glance.
  Disabled under prefers-reduced-motion.
*/
export default function ScrollProgress() {
  const still = useStill();
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 280, damping: 32, restDelta: 0.001 });

  if (still) return null;

  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX }}
      className="pointer-events-none fixed top-0 right-0 left-0 z-50 h-[2.5px] origin-left bg-gradient-to-r from-champagne-ink via-champagne to-[#e5ba73]"
    />
  );
}
