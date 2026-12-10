"use client";

import { useEffect, useRef } from "react";
import { DEFAULT_VIEW, edge, nearness, rungs, type View } from "@/lib/mobius";
import { cn } from "@/lib/utils";

/*
  The hero's Möbius ring, drawn on a 2D canvas (no WebGL, per the plan).
  Intro: the rungs sweep in round the loop while the edge draws itself (about 1.5s).
  After that the rungs flow slowly along the band (the endless loop), the ring sways a little, leans toward the pointer (mouse only) and turns
  a little as the page scrolls. It sleeps when off screen or in a background tab.
  Reduced motion: one still frame, fully drawn.
*/

const CHAMPAGNE = [184, 149, 94];
const CHAMPAGNE_INK = [124, 94, 44];
const NAVY = [14, 26, 43];
const INTRO_MS = 1500;
const easeOutExpo = (t: number) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t));
const mix = (a: number[], b: number[], t: number) => a.map((v, i) => Math.round(v + (b[i] - v) * t));

export default function Mobius({ className, delay = 150 }: { className?: string; delay?: number }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const seen = document.documentElement.classList.contains("intro-seen");
    const introMs = seen ? 700 : INTRO_MS;
    const wait = seen ? 0 : delay;
    const fine = window.matchMedia("(pointer: fine)").matches;
    let w = 0, h = 0, dpr = 1, count = 120;
    let raf = 0, visible = true, start = 0, last = 0;
    let phase = 0, clock = 0;
    const lean = { x: 0, y: 0, tx: 0, ty: 0 };

    const size = () => {
      const r = canvas.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = r.width;
      h = r.height;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      count = w < 420 ? 84 : 128;
    };

    const draw = (progress: number) => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      const scale = Math.min(w, h) * 0.3;
      const cx = w / 2, cy = h / 2;
      const view: View = {
        ...DEFAULT_VIEW,
        // sway round the chosen angle instead of spinning, so the twist never turns away; scrolling turns it a little
        spin: DEFAULT_VIEW.spin + Math.sin(clock * 0.00018) * 0.32 + Math.min(window.scrollY, 1200) * 0.0006,
        tiltX: DEFAULT_VIEW.tiltX + lean.y * 0.22,
        tiltY: DEFAULT_VIEW.tiltY + lean.x * 0.3,
      };

      // rungs, far ones first so near ones sit on top
      const list = rungs(count, view, phase).map((r, i) => ({ ...r, i })).sort((a, b) => a.depth - b.depth);
      ctx.lineCap = "round";
      for (const r of list) {
        const at = r.i / count; // where this rung sits in the intro sweep
        const reveal = Math.min(1, Math.max(0, (progress * 1.15 - at) / 0.15));
        if (reveal <= 0) continue;
        const n = nearness(r.depth);
        const [cr, cg, cb] = mix(CHAMPAGNE, CHAMPAGNE_INK, n);
        ctx.strokeStyle = `rgba(${cr},${cg},${cb},${(0.16 + 0.7 * n * n) * reveal})`;
        ctx.lineWidth = 0.6 + 0.9 * n;
        ctx.beginPath();
        ctx.moveTo(cx + r.x1 * scale, cy + r.y1 * scale);
        ctx.lineTo(cx + r.x2 * scale, cy + r.y2 * scale);
        ctx.stroke();
      }

      // the single edge, drawn as segments so it fades with depth
      const pts = edge(360, view);
      const upto = Math.floor(pts.length * easeOutExpo(Math.min(1, progress * 1.05)));
      for (let i = 1; i < upto; i++) {
        const a = pts[i - 1], b = pts[i];
        const n = nearness((a.depth + b.depth) / 2);
        ctx.strokeStyle = `rgba(${NAVY[0]},${NAVY[1]},${NAVY[2]},${0.1 + 0.55 * n})`;
        ctx.lineWidth = 0.75 + 0.75 * n;
        ctx.beginPath();
        ctx.moveTo(cx + a.x * scale, cy + a.y * scale);
        ctx.lineTo(cx + b.x * scale, cy + b.y * scale);
        ctx.stroke();
      }
    };

    const frame = (t: number) => {
      if (!start) start = t;
      const dt = last ? Math.min(64, t - last) : 16;
      last = t;
      const progress = easeOutExpo(Math.min(1, Math.max(0, (t - start - wait) / introMs)));
      phase += dt * 0.00009; // the rungs drift along the band: one lap in about a minute
      clock += dt;
      lean.x += (lean.tx - lean.x) * 0.05;
      lean.y += (lean.ty - lean.y) * 0.05;
      draw(progress);
      if (visible) raf = requestAnimationFrame(frame);
    };

    size();
    if (reduce) {
      draw(1);
      const ro = new ResizeObserver(() => {
        size();
        draw(1);
      });
      ro.observe(canvas);
      return () => ro.disconnect();
    }

    const ro = new ResizeObserver(size);
    ro.observe(canvas);
    const io = new IntersectionObserver(([e]) => {
      const was = visible;
      visible = e.isIntersecting && !document.hidden;
      if (visible && !was) {
        last = 0;
        raf = requestAnimationFrame(frame);
      }
    });
    io.observe(canvas);
    const onVis = () => {
      const was = visible;
      visible = !document.hidden;
      if (visible && !was) {
        last = 0;
        raf = requestAnimationFrame(frame);
      }
    };
    document.addEventListener("visibilitychange", onVis);
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      lean.tx = (e.clientX / window.innerWidth - 0.5) * 2;
      lean.ty = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    if (fine) window.addEventListener("pointermove", onMove, { passive: true });
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      window.removeEventListener("pointermove", onMove);
    };
  }, [delay]);

  return <canvas ref={canvasRef} aria-hidden="true" className={cn("block h-full w-full", className)} />;
}
