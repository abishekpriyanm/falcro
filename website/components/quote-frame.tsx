"use client";

import { useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { useIsomorphicLayoutEffect } from "@/lib/use-isomorphic-layout-effect";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const R = 16; // the card's corner

// The gold ribbon comes in from the left, runs once around the quote form and stays as its outline. Put it inside a
// positioned card. Without motion the outline is simply there.
export default function QuoteFrame() {
  const svg = useRef<SVGSVGElement>(null);
  const [{ w, h }, setBox] = useState({ w: 0, h: 0 });

  useIsomorphicLayoutEffect(() => {
    const card = svg.current?.parentElement;
    if (!card) return;
    const measure = () => setBox({ w: card.offsetWidth, h: card.offsetHeight });
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(card);
    return () => ro.disconnect();
  }, []);

  useGSAP(
    () => {
      const lead = svg.current?.querySelector<SVGPathElement>("[data-lead]");
      const ring = svg.current?.querySelector<SVGPathElement>("[data-ring]");
      if (!lead || !ring || !w) return;
      gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
        // pathLength is 1000 on both (GSAP rounds to whole pixels): the gap hides what is not drawn yet
        gsap.set([lead, ring], { strokeDasharray: "1000 1000", strokeDashoffset: 1000 });
        gsap
          .timeline({ scrollTrigger: { trigger: svg.current, start: "top 78%", once: true } })
          .to(lead, { strokeDashoffset: 0, duration: 0.4, ease: "power1.in" })
          .to(ring, { strokeDashoffset: 0, duration: 1.5, ease: "power2.inOut" })
          .to(lead, { strokeDashoffset: -1000, duration: 0.5, ease: "power2.out" }, 0.45)
          .set(ring, { strokeDasharray: "none" });
      });
    },
    // the first real size starts it; a later change of height only redraws the outline
    { scope: svg, dependencies: [w > 0] },
  );

  return (
    <svg ref={svg} aria-hidden="true" width={w} height={h} className="pointer-events-none absolute -inset-px z-20 overflow-visible">
      <defs>
        <linearGradient id="quote-frame" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#e0b46e" />
          <stop offset="0.35" stopColor="#c68b40" />
          <stop offset="0.6" stopColor="#8a5f24" />
          <stop offset="0.82" stopColor="#c68b40" />
          <stop offset="1" stopColor="#e8c07c" />
        </linearGradient>
      </defs>
      {w ? (
        <g fill="none" strokeWidth="2" strokeLinecap="round">
          <path data-lead pathLength={1000} stroke="#c68b40" strokeDasharray="1000 1000" strokeDashoffset="1000" d={`M ${-w * 0.32} -84 C ${-w * 0.16} -84, ${-w * 0.12} 0, ${R + 20} 0`} />
          <path
            data-ring
            pathLength={1000}
            stroke="url(#quote-frame)"
            d={`M ${R + 20} 0 H ${w - R} A ${R} ${R} 0 0 1 ${w} ${R} V ${h - R} A ${R} ${R} 0 0 1 ${w - R} ${h} H ${R} A ${R} ${R} 0 0 1 0 ${h - R} V ${R} A ${R} ${R} 0 0 1 ${R} 0 Z`}
          />
        </g>
      ) : null}
    </svg>
  );
}
