"use client";

import { useEffect, useRef, type RefObject } from "react";
import { ribbonPath, type Point } from "@/lib/ribbon-path";

const DURATION = 900;
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/*
  The order, as a gold dot, from the customer's website to the owner's screen. The parent mounts it when the order
  should travel and removes it on onLanded. `stops` are the elements it passes, measured when it starts.
*/
export default function OrderDot({ within, stops, onLanded }: { within: RefObject<HTMLElement | null>; stops: string[]; onLanded: () => void }) {
  const path = useRef<SVGPathElement>(null);
  const dot = useRef<SVGCircleElement>(null);
  const landed = useRef(onLanded);
  useEffect(() => {
    landed.current = onLanded;
  });

  useEffect(() => {
    const el = within.current;
    const p = path.current;
    const c = dot.current;
    if (!el || !p || !c) return;
    const box = el.getBoundingClientRect();
    const points = stops.flatMap((id): Point[] => {
      const r = document.getElementById(id)?.getBoundingClientRect();
      return r ? [{ x: r.left + r.width / 2 - box.left, y: r.top + r.height / 2 - box.top }] : [];
    });
    p.setAttribute("d", ribbonPath(points));
    const total = points.length < 2 ? 0 : p.getTotalLength();
    let raf = 0;
    let start = 0;
    const step = (now: number) => {
      start ||= now;
      const t = total === 0 ? 1 : Math.min(1, (now - start) / DURATION);
      if (total > 0) {
        const at = p.getPointAtLength(total * ease(t));
        c.setAttribute("cx", `${at.x}`);
        c.setAttribute("cy", `${at.y}`);
        c.style.opacity = "1";
      }
      if (t < 1) raf = requestAnimationFrame(step);
      else landed.current();
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [within, stops]);

  return (
    <svg aria-hidden="true" className="pointer-events-none absolute inset-0 z-10 size-full overflow-visible">
      <path ref={path} fill="none" />
      <circle ref={dot} r="8" fill="var(--color-champagne)" stroke="var(--color-raised)" strokeWidth="3" style={{ opacity: 0 }} />
    </svg>
  );
}
