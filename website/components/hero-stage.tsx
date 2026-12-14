"use client";

import { useRef, type ReactNode } from "react";
import { motion, useScroll, useTransform } from "motion/react";
import { useStill } from "@/lib/use-still";

/*
  Hero section wrapper: links scroll progress across #top to subtle vertical depth and scale on the WebGL2 Möbius sculpture,
  leaving the headline and action buttons crisp and stationary for immediate reading.
*/
export default function HeroStage({ ribbon, children }: { ribbon: ReactNode; children: ReactNode }) {
  const ref = useRef<HTMLElement>(null);
  const still = useStill();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"],
  });

  const y = useTransform(scrollYProgress, [0, 1], [0, 72]);
  const scale = useTransform(scrollYProgress, [0, 1], [1, 0.94]);

  return (
    <section ref={ref} id="top" aria-labelledby="hero-h" className="relative isolate overflow-hidden">
      <div aria-hidden="true" className="hero-haze pointer-events-none absolute inset-0 -z-20" />
      <motion.div
        aria-hidden="true"
        style={still ? undefined : { y, scale }}
        className="pointer-events-none absolute inset-0 -z-10 [mask-image:linear-gradient(to_bottom,#000_68%,transparent_98%)] will-change-transform"
      >
        {ribbon}
      </motion.div>
      {children}
    </section>
  );
}
