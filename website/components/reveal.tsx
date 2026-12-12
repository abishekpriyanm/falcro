"use client";

import type { ReactNode } from "react";
import { motion } from "motion/react";

// With reduced motion, whatever waits to fade in is simply there. This is CSS on purpose: the server always sends the
// waiting state, so choosing it in code would leave the text hidden until scripts run, or for good.
export const SHOWN_WHEN_STILL = "motion-reduce:opacity-100! motion-reduce:transform-none!";

// One short fade-up when a group first scrolls into view, once. Everything carries data-reveal, and the layout's
// <noscript> style shows it at once when scripts are off, so no text waits on an animation.
export function Reveal({ children, className = "", delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  return (
    <motion.div
      data-reveal
      className={`${className} ${SHOWN_WHEN_STILL}`}
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-10% 0px" }}
      transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1], delay }}
    >
      {children}
    </motion.div>
  );
}

export const staggerItem = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: 0.7, ease: [0.16, 1, 0.3, 1] as const } },
};
