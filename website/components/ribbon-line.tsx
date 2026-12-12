"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { useReducedMotion } from "motion/react";
import { lengthAtY, ribbonPath, type Point, type Sample } from "@/lib/ribbon-path";

/*
  The gold line that runs down the page behind the content. Wrap the sections in <RibbonLine> and drop
  <RibbonMark line="a" className="..."/> where the line should pass; marks join up in page order.
  Each "line" name is a separate stroke, so the line can stop and start again.
*/

export function RibbonMark({ line, className }: { line: string; className: string }) {
  return <span aria-hidden="true" data-ribbon={line} className={`pointer-events-none absolute size-0 ${className}`} />;
}

const READ_LINE = 0.72; // the line is drawn down to this share of the screen height
const SAMPLES = 240;

export default function RibbonLine({ children }: { children: ReactNode }) {
  const wrap = useRef<HTMLDivElement>(null);
  const paths = useRef<(SVGPathElement | null)[]>([]);
  const [lines, setLines] = useState<string[]>([]);
  const reduce = useReducedMotion();

  // work the line out from the marks, and again whenever the layout changes size
  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    let raf = 0;
    const measure = () => {
      const box = el.getBoundingClientRect();
      const groups = new Map<string, Point[]>();
      el.querySelectorAll<HTMLElement>("[data-ribbon]").forEach((m) => {
        const r = m.getBoundingClientRect();
        const key = m.dataset.ribbon!;
        groups.set(key, [...(groups.get(key) ?? []), { x: r.left - box.left, y: r.top - box.top }]);
      });
      const next = [...groups.values()].map(ribbonPath).filter(Boolean);
      setLines((prev) => (prev.join() === next.join() ? prev : next));
    };
    const later = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(measure);
    };
    const ro = new ResizeObserver(later);
    ro.observe(el);
    later();
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, []);

  // draw it down to where the reader is
  useEffect(() => {
    const el = wrap.current;
    if (!el || lines.length === 0) return;
    const strokes = paths.current.slice(0, lines.length).flatMap((p) => {
      if (!p) return [];
      const total = p.getTotalLength();
      const samples: Sample[] = Array.from({ length: SAMPLES + 1 }, (_, i) => {
        const length = (total * i) / SAMPLES;
        return { length, y: p.getPointAtLength(length).y };
      });
      p.style.strokeDasharray = `${total}`;
      return [{ p, total, samples, shown: 0 }];
    });
    if (reduce) {
      strokes.forEach((s) => (s.p.style.strokeDashoffset = "0"));
      return;
    }
    let raf = 0;
    const step = () => {
      raf = 0;
      const y = window.innerHeight * READ_LINE - el.getBoundingClientRect().top;
      let moving = false;
      for (const s of strokes) {
        const target = lengthAtY(s.samples, y);
        s.shown += (target - s.shown) * 0.14;
        if (Math.abs(target - s.shown) < 0.5) s.shown = target;
        else moving = true;
        s.p.style.strokeDashoffset = `${s.total - s.shown}`;
      }
      if (moving) raf = requestAnimationFrame(step);
    };
    const wake = () => {
      if (!raf) raf = requestAnimationFrame(step);
    };
    wake();
    window.addEventListener("scroll", wake, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", wake);
    };
  }, [lines, reduce]);

  return (
    <div ref={wrap} className="relative isolate">
      <svg aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 size-full overflow-visible">
        {lines.map((d, i) => (
          <path
            key={i}
            ref={(p) => {
              paths.current[i] = p;
            }}
            d={d}
            fill="none"
            stroke="var(--color-champagne)"
            strokeWidth="2.25"
            strokeLinecap="round"
            style={{ strokeDasharray: "0 99999" }}
          />
        ))}
      </svg>
      {children}
    </div>
  );
}
