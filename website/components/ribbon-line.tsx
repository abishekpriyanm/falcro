"use client";

import { useLayoutEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { isSettled, lengthAtY, ribbonSamples, strandOutline, type Point, type RibbonSample } from "@/lib/ribbon-path";

/*
  The gold ribbon that runs down the page behind the content: two strands that cross at the turns, like the ring in
  the logo. Wrap the sections in <RibbonLine> and drop <RibbonMark line="a" className="..."/> where it should pass;
  marks join up in page order. Each "line" name is a separate ribbon, so it can stop and start again.
*/

export function RibbonMark({ line, className, id }: { line: string; className: string; id?: string }) {
  return <span id={id} aria-hidden="true" data-ribbon={line} className={`pointer-events-none absolute size-0 ${className}`} />;
}

// Motion's own hook reads the setting once; this one also follows a change made while the page is open.
const STILL = "(prefers-reduced-motion: reduce)";
const watchStill = (changed: () => void) => {
  const q = window.matchMedia(STILL);
  q.addEventListener("change", changed);
  return () => q.removeEventListener("change", changed);
};
export const useStill = () => useSyncExternalStore(watchStill, () => window.matchMedia(STILL).matches, () => false);

const READ_LINE = 0.72; // the ribbon is drawn down to this share of the screen height
const CATCH_UP = 110; // ms; how softly it follows the reader
const PIECE = 34; // samples per piece, about 170px. Only the pieces at the growing end are redrawn.

type Line = { name: string; samples: RibbonSample[]; pieces: { from: number; to: number }[] };

function toLine(name: string, points: Point[]): Line[] {
  const samples = ribbonSamples(points);
  if (samples.length < 2) return [];
  const pieces: Line["pieces"] = [];
  for (let from = 0; from < samples.length - 1; from += PIECE) pieces.push({ from, to: Math.min(from + PIECE, samples.length - 1) });
  return [{ name, samples, pieces }];
}

// bronze, from the shaded side of the logo's ring to the bright one
const TONES = [[122, 80, 32], [198, 139, 64], [232, 188, 118]];
function bronze(lit: number) {
  const at = lit * 2;
  const i = at >= 1 ? 1 : 0;
  return `rgb(${TONES[i].map((c, k) => Math.round(c + (TONES[i + 1][k] - c) * (at - i))).join(" ")})`;
}

function Shade({ id, samples, strand, from, to }: { id: string; samples: RibbonSample[]; strand: 0 | 1; from: number; to: number }) {
  const a = samples[from];
  const b = samples[to];
  const w = b.x - a.x;
  const h = b.y - a.y;
  const stops = Array.from({ length: 7 }, (_, k) => samples[Math.round(from + ((to - from) * k) / 6)]);
  return (
    <linearGradient id={id} gradientUnits="userSpaceOnUse" x1={a.x} y1={a.y} x2={b.x} y2={b.y}>
      {stops.map((s, k) => (
        <stop key={k} offset={((s.x - a.x) * w + (s.y - a.y) * h) / (w * w + h * h || 1)} stopColor={bronze(s.strands[strand].lit)} />
      ))}
    </linearGradient>
  );
}

export default function RibbonLine({ children }: { children: ReactNode }) {
  const wrap = useRef<HTMLDivElement>(null);
  const svg = useRef<SVGSVGElement>(null);
  const [lines, setLines] = useState<Line[]>([]);
  const started = useRef(new Set<string>()); // lines already drawn once; a new layout must not replay them
  const still = useStill();

  // work the lines out from the marks, and again whenever the layout changes size
  useLayoutEffect(() => {
    const el = wrap.current;
    if (!el) return;
    let raf = 0;
    let key = "";
    const measure = () => {
      const box = el.getBoundingClientRect();
      const groups: Record<string, Point[]> = {};
      el.querySelectorAll<HTMLElement>("[data-ribbon]").forEach((m) => {
        const r = m.getBoundingClientRect();
        const half = (v: number) => Math.round(v * 2) / 2;
        (groups[m.dataset.ribbon!] ??= []).push({ x: half(r.left - box.left), y: half(r.top - box.top) });
      });
      const next = JSON.stringify(groups);
      if (next === key) return;
      key = next;
      setLines(Object.entries(groups).flatMap(([name, points]) => toLine(name, points)));
    };
    const later = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(measure);
    };
    const ro = new ResizeObserver(later);
    ro.observe(el);
    // a mark can also move while the whole keeps its height
    el.querySelectorAll("[data-ribbon]").forEach((m) => m.parentElement && ro.observe(m.parentElement));
    later();
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, []);

  // draw them down to where the reader is
  useLayoutEffect(() => {
    const el = wrap.current;
    if (!el || !svg.current || lines.length === 0) return;
    const ribbons = lines.map((line, i) => {
      const paths = svg.current!.children[i].querySelectorAll("path");
      const strands = line.pieces.map((_, k) => [paths[k * 2], paths[k * 2 + 1]]);
      return { ...line, strands, state: line.pieces.map(() => ""), shown: 0 };
    });
    const draw = (r: (typeof ribbons)[number]) =>
      r.pieces.forEach(({ from, to }, k) => {
        const state = r.shown <= r.samples[from].length ? "none" : isSettled(r.samples, to, r.shown) ? "whole" : "part";
        if (state === r.state[k] && state !== "part") return;
        r.state[k] = state;
        const shown = state === "whole" ? Infinity : r.shown;
        r.strands[k].forEach((p, s) => p.setAttribute("d", state === "none" ? "" : strandOutline(r.samples, s as 0 | 1, from, to, shown)));
      });
    if (still) {
      ribbons.forEach((r) => {
        r.shown = Infinity;
        draw(r);
        started.current.add(r.name);
      });
      return;
    }
    const readTo = () => window.innerHeight * READ_LINE - el.getBoundingClientRect().top;
    const here = readTo();
    for (const r of ribbons) {
      if (started.current.has(r.name)) r.shown = lengthAtY(r.samples, here);
      started.current.add(r.name);
      draw(r);
    }
    let raf = 0;
    let last = 0;
    const step = (now: number) => {
      const follow = 1 - Math.exp(-Math.min(64, last ? now - last : 16.7) / CATCH_UP);
      last = now;
      const y = readTo();
      let moving = false;
      for (const r of ribbons) {
        const target = lengthAtY(r.samples, y);
        if (target === r.shown) continue;
        r.shown += (target - r.shown) * follow;
        if (Math.abs(target - r.shown) < 0.5) r.shown = target;
        else moving = true;
        draw(r);
      }
      raf = moving ? requestAnimationFrame(step) : 0;
      if (!moving) last = 0;
    };
    const wake = () => {
      if (!raf) raf = requestAnimationFrame(step);
    };
    wake();
    window.addEventListener("scroll", wake, { passive: true });
    window.addEventListener("resize", wake);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", wake);
      window.removeEventListener("resize", wake);
    };
  }, [lines, still]);

  return (
    <div ref={wrap} className="relative isolate">
      <svg ref={svg} aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 size-full overflow-visible">
        {lines.map(({ name, samples, pieces }) => (
          <g key={name} data-ribbon-line={name}>
            {pieces.map(({ from, to }, k) =>
              ([0, 1] as const).map((s) => {
                const id = `ribbon-${name}-${k}-${s}`;
                return (
                  <g key={id}>
                    <Shade id={id} samples={samples} strand={s} from={from} to={to} />
                    <path fill={`url(#${id})`} />
                  </g>
                );
              }),
            )}
          </g>
        ))}
      </svg>
      {children}
    </div>
  );
}
