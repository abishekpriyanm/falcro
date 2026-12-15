"use client";

import { memo, useRef, useState, type ReactNode, type RefObject } from "react";
import { isSettled, lengthAtY, ribbonSamples, strandOutline, type Point, type RibbonSample } from "@/lib/ribbon-path";
import { useIsomorphicLayoutEffect } from "@/lib/use-isomorphic-layout-effect";
import { useStill } from "@/lib/use-still";

/*
  The gold ribbon that runs down the page behind the content: two strands that cross at the turns, like the ring in
  the logo. Wrap the sections in <RibbonLine> and drop <RibbonMark line="a" className="..."/> where it should pass;
  marks join up in page order. Each "line" name is a separate ribbon, so it can stop and start again.
*/

export function RibbonMark({ line, className, id }: { line: string; className: string; id?: string }) {
  return <span id={id} aria-hidden="true" data-ribbon={line} className={`pointer-events-none absolute size-0 ${className}`} />;
}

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

// One named line. Memoised, and with its own drawing, so a change to one line leaves the others alone.
const Ribbon = memo(function Ribbon({ line: { name, samples, pieces }, wrap, still }: { line: Line; wrap: RefObject<HTMLDivElement | null>; still: boolean }) {
  const group = useRef<SVGGElement>(null);
  const started = useRef(false); // already drawn once; a new layout must not replay it

  // draw it down to where the reader is
  useIsomorphicLayoutEffect(() => {
    const el = wrap.current;
    if (!el || !group.current) return;
    const paths = group.current.querySelectorAll("path");
    const states = pieces.map(() => "");
    let shown = 0;
    const draw = () =>
      pieces.forEach(({ from, to }, k) => {
        const state = shown <= samples[from].length ? "none" : isSettled(samples, to, shown) ? "whole" : "part";
        if (state === states[k] && state !== "part") return;
        states[k] = state;
        const upTo = state === "whole" ? Infinity : shown;
        ([0, 1] as const).forEach((s) => paths[k * 2 + s].setAttribute("d", state === "none" ? "" : strandOutline(samples, s, from, to, upTo)));
      });
    const target = () => lengthAtY(samples, window.innerHeight * READ_LINE - el.getBoundingClientRect().top);
    if (still) shown = Infinity;
    else if (started.current) shown = target();
    started.current = true;
    draw();
    if (still) return;
    let raf = 0;
    let last = 0;
    const step = (now: number) => {
      const follow = 1 - Math.exp(-Math.min(64, last ? now - last : 16.7) / CATCH_UP);
      last = now;
      const end = target();
      const there = Math.abs(end - shown) < 0.5;
      if (end !== shown) {
        shown = there ? end : shown + (end - shown) * follow;
        draw();
      }
      raf = there ? 0 : requestAnimationFrame(step);
      if (there) last = 0;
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
  }, [samples, pieces, wrap, still]);

  return (
    <g ref={group} data-ribbon-line={name}>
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
  );
});

export default function RibbonLine({ children }: { children: ReactNode }) {
  const wrap = useRef<HTMLDivElement>(null);
  const [lines, setLines] = useState<Line[]>([]);
  const still = useStill();

  // work the lines out from the marks, and again whenever the layout changes size
  useIsomorphicLayoutEffect(() => {
    const el = wrap.current;
    if (!el) return;
    let raf = 0;
    const worked = new Map<string, { key: string; line: Line[] }>(); // each line as last worked out, kept until its marks move
    const measure = () => {
      const box = el.getBoundingClientRect();
      const groups: Record<string, Point[]> = {};
      el.querySelectorAll<HTMLElement>("[data-ribbon]").forEach((m) => {
        if (!m.getClientRects().length) return; // in a part that is not shown
        const r = m.getBoundingClientRect();
        const half = (v: number) => Math.round(v * 2) / 2;
        (groups[m.dataset.ribbon!] ??= []).push({ x: half(r.left - box.left), y: half(r.top - box.top) });
      });
      let changed = worked.size !== Object.keys(groups).length;
      for (const name of worked.keys()) if (!groups[name]) worked.delete(name);
      for (const [name, points] of Object.entries(groups)) {
        const key = JSON.stringify(points);
        if (worked.get(name)?.key === key) continue;
        worked.set(name, { key, line: toLine(name, points) });
        changed = true;
      }
      if (changed) setLines([...worked.values()].flatMap((w) => w.line));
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

  return (
    <div ref={wrap} className="relative isolate">
      <svg aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 size-full overflow-visible">
        {lines.map((line) => (
          <Ribbon key={line.name} line={line} wrap={wrap} still={still} />
        ))}
      </svg>
      {children}
    </div>
  );
}
