"use client";

import { useEffect, useLayoutEffect, useRef, type RefObject } from "react";
import { orderPath } from "@/lib/ribbon-path";

const DURATION = 1000;
const MENU = 60; // px from the top of the screen, just under the menu's edge
const TRAIL = 0.17; // the trail ends where the order was this share of the journey ago
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/*
  The order on its way from the customer's website to the owner's screen: a gold dot with a short trail that leaves
  one card, runs along the ribbon and enters the other. The parent mounts it when the order should travel and removes
  it on onLanded. from, rail and to are element ids; the ribbon passes through rail. They are measured again if the
  layout changes on the way. If one is missing the order lands at once, so it can never be lost.
*/
export default function OrderDot({ within, from, rail, to, onLanded }: { within: RefObject<HTMLElement | null>; from: string; rail: string; to: string; onLanded: () => void }) {
  const svg = useRef<SVGSVGElement>(null);
  const landed = useRef(onLanded);
  useEffect(() => {
    landed.current = onLanded;
  });

  // a layout effect, so its clean-up stops the next frame before the order leaves the page
  useLayoutEffect(() => {
    const el = within.current;
    const drawing = svg.current;
    if (!el || !drawing) return;
    const [glow, trail] = drawing.querySelectorAll("path");
    const dot = drawing.querySelector("g")!;
    let total = 0;

    const measure = () => {
      const box = el.getBoundingClientRect();
      const [a, r, b] = [from, rail, to].map((id) => document.getElementById(id)?.getBoundingClientRect());
      total = 0;
      if (!a || !r || !b) return;
      const railX = r.left - box.left;
      // the side of an element that faces the ribbon
      const facing = (e: DOMRect) => ({ x: (railX + box.left < e.left + e.width / 2 ? e.left - 10 : e.right + 10) - box.left, y: e.top + e.height / 2 - box.top });
      const end = facing(b);
      let start = facing(a);
      const top = MENU - box.top;
      // on a phone the customer's card has scrolled away: come in from under the menu, along the ribbon
      if (start.y < top && top < end.y) start = { x: railX, y: top };
      // on a low window the owner's list may have: go in where the card can still be seen
      else if (end.y < top + 40 && top + 40 < start.y) end.y = top + 40;
      const d = orderPath(start, railX, end);
      glow.setAttribute("d", d);
      trail.setAttribute("d", d);
      total = trail.getTotalLength();
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    window.addEventListener("resize", measure);

    let raf = 0;
    let begun = 0;
    const step = (now: number) => {
      begun ||= now;
      const t = total === 0 ? 1 : Math.min(1, (now - begun) / DURATION);
      if (t === 1) return landed.current();
      const head = total * ease(t);
      const tail = total * ease(Math.max(0, t - TRAIL));
      const at = trail.getPointAtLength(head);
      for (const p of [glow, trail]) {
        p.style.strokeDasharray = `${head - tail} ${total}`;
        p.style.strokeDashoffset = `${-tail}`;
      }
      // it appears as it leaves the first card and sinks into the second
      const size = Math.min(1, t / 0.12, (1 - t) / 0.1);
      dot.setAttribute("transform", `translate(${at.x} ${at.y}) scale(${size})`);
      drawing.style.opacity = "1";
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [within, from, rail, to]);

  return (
    <svg ref={svg} aria-hidden="true" data-order className="pointer-events-none absolute inset-0 z-10 size-full overflow-visible" style={{ opacity: 0 }}>
      <path fill="none" stroke="#e8bc76" strokeOpacity="0.38" strokeWidth="13" strokeLinecap="round" />
      <path fill="none" stroke="#e8bc76" strokeWidth="4.5" strokeLinecap="round" />
      <g>
        <circle r="15" fill="#e8bc76" fillOpacity="0.35" />
        <circle r="8" fill="var(--color-champagne)" stroke="var(--color-raised)" strokeWidth="2.5" />
      </g>
    </svg>
  );
}
