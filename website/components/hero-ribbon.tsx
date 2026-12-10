"use client";

import { useEffect, useRef } from "react";
import { DEFAULT_VIEW, frame, gold, point, shade, type View } from "@/lib/ribbon";
import { cn } from "@/lib/utils";

/*
  The hero's gold infinity ribbon, on a 2D canvas (no WebGL).
  Intro: the band sweeps round the eight while its fine wires fade in (about 1.6s).
  After that a soft glint travels along the band, the eight sways a little, leans toward the pointer (mouse only)
  and turns a touch as the page scrolls. It sleeps when off screen or in a background tab.
  Reduced motion: one still frame, fully drawn.
*/

const SEGMENTS = 300;
const WIRES = [1.7, 2.3, 2.9, 3.5, 4.1, 4.8, 5.6, -1.8, -2.5, -3.3];
const INTRO_MS = 1600;
const TAU = Math.PI * 2;
const easeOutExpo = (t: number) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t));

export default function HeroRibbon({ className, delay = 120 }: { className?: string; delay?: number }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const seen = document.documentElement.classList.contains("intro-seen");
    const introMs = seen ? 700 : INTRO_MS;
    const wait = seen ? 0 : delay;
    const fine = window.matchMedia("(pointer: fine)").matches;
    const frames = Array.from({ length: SEGMENTS + 1 }, (_, i) => frame((i / SEGMENTS) * TAU));

    let w = 0, h = 0, dpr = 1;
    let raf = 0, visible = true, start = 0, last = 0, clock = 0;
    const lean = { x: 0, y: 0, tx: 0, ty: 0 };

    const size = () => {
      const r = canvas.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = r.width;
      h = r.height;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    };

    const draw = (progress: number) => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      const scale = Math.min(w * 0.4, h * 0.8);
      const cx = w / 2, cy = h / 2;
      const view: View = {
        ...DEFAULT_VIEW,
        rotY: DEFAULT_VIEW.rotY + Math.sin(clock * 0.00021) * 0.16 + lean.x * 0.12 + Math.min(window.scrollY, 1000) * 0.0003,
        rotX: DEFAULT_VIEW.rotX + Math.sin(clock * 0.00016) * 0.05 + lean.y * 0.08,
      };
      const sx = (x: number) => cx + x * scale * 1.12; // a little wider than tall, so the loops clear the words
      const sy = (y: number) => cy + y * scale;
      const wiresIn = Math.min(1, Math.max(0, (progress - 0.35) / 0.65));

      // fine wires round the band, behind it
      if (wiresIn > 0) {
        ctx.lineWidth = 0.7;
        for (const v of WIRES) {
          const a = (0.34 - Math.abs(v) * 0.042) * wiresIn;
          if (a <= 0) continue;
          ctx.strokeStyle = `rgba(190,146,80,${a})`;
          ctx.beginPath();
          for (let i = 0; i <= SEGMENTS; i += 2) {
            const p = point(0, v, view, frames[i]);
            if (i === 0) ctx.moveTo(sx(p.x), sy(p.y));
            else ctx.lineTo(sx(p.x), sy(p.y));
          }
          ctx.stroke();
        }
      }

      // the band itself: quads sorted far to near, each lit by its own normal
      const glintAt = (clock * 0.00012) % TAU;
      const shown = Math.floor(SEGMENTS * Math.min(1, progress * 1.12));
      const quads = [];
      for (let i = 0; i < shown; i++) {
        const f0 = frames[i], f1 = frames[i + 1];
        const a = point(0, -1, view, f0), b = point(0, 1, view, f0);
        const c = point(0, 1, view, f1), d = point(0, -1, view, f1);
        quads.push({ a, b, c, d, z: (a.z + b.z + c.z + d.z) / 4, i, n: f0.n });
      }
      quads.sort((p, q) => p.z - q.z);
      ctx.lineJoin = "round";
      for (const q of quads) {
        const t = (q.i / SEGMENTS) * TAU;
        let gap = Math.abs(t - glintAt);
        gap = Math.min(gap, TAU - gap);
        const lit = shade(q.n, view);
        const k = 0.12 + 0.78 * lit + 0.22 * Math.pow(lit, 14) + 0.2 * Math.exp(-(gap * gap) / 0.05);
        const [r, g, b] = gold(k);
        ctx.fillStyle = ctx.strokeStyle = `rgb(${r},${g},${b})`;
        ctx.lineWidth = 0.6;
        ctx.beginPath();
        ctx.moveTo(sx(q.a.x), sy(q.a.y));
        ctx.lineTo(sx(q.b.x), sy(q.b.y));
        ctx.lineTo(sx(q.c.x), sy(q.c.y));
        ctx.lineTo(sx(q.d.x), sy(q.d.y));
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }

      // a thin darker rim on both edges gives the band its thickness
      ctx.lineWidth = 0.8;
      ctx.strokeStyle = "rgba(122,76,23,0.35)";
      for (const v of [-1, 1]) {
        ctx.beginPath();
        for (let i = 0; i <= shown; i++) {
          const p = point(0, v, view, frames[i]);
          if (i === 0) ctx.moveTo(sx(p.x), sy(p.y));
          else ctx.lineTo(sx(p.x), sy(p.y));
        }
        ctx.stroke();
      }
    };

    const tick = (t: number) => {
      if (!start) start = t;
      const dt = last ? Math.min(64, t - last) : 16;
      last = t;
      clock += dt;
      lean.x += (lean.tx - lean.x) * 0.05;
      lean.y += (lean.ty - lean.y) * 0.05;
      draw(easeOutExpo(Math.min(1, Math.max(0, (t - start - wait) / introMs))));
      if (visible) raf = requestAnimationFrame(tick);
    };

    size();
    if (reduce) {
      clock = 0;
      draw(1);
      const ro = new ResizeObserver(() => {
        size();
        draw(1);
      });
      ro.observe(canvas);
      return () => ro.disconnect();
    }

    const wake = () => {
      last = 0;
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(tick);
    };
    const ro = new ResizeObserver(size);
    ro.observe(canvas);
    let onScreen = true;
    const io = new IntersectionObserver(([e]) => {
      onScreen = e.isIntersecting;
      const was = visible;
      visible = onScreen && !document.hidden;
      if (visible && !was) wake();
    });
    io.observe(canvas);
    const onVis = () => {
      const was = visible;
      visible = onScreen && !document.hidden;
      if (visible && !was) wake();
    };
    document.addEventListener("visibilitychange", onVis);
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      lean.tx = (e.clientX / window.innerWidth - 0.5) * 2;
      lean.ty = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    if (fine) window.addEventListener("pointermove", onMove, { passive: true });
    raf = requestAnimationFrame(tick);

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
