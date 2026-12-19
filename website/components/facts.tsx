"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP, ScrollTrigger);

// The facts strip under the hero. It fades as soon as the page moves, before the gold of the ring passes behind it.
export default function Facts({ facts }: { facts: string[] }) {
  const ref = useRef<HTMLUListElement>(null);
  useGSAP(() => {
    gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
      const start = () => {
        const y = window.scrollY + ref.current!.getBoundingClientRect().bottom;
        return Math.max(0, y - window.innerHeight * 0.97); // on a tall screen the strip is well up the page from the start
      };
      gsap.to(ref.current, {
        opacity: 0,
        ease: "none",
        scrollTrigger: { start, end: () => start() + window.innerHeight * 0.15, scrub: true },
      });
    });
  });
  return (
    <ul
      ref={ref}
      aria-label="About Falcro Groups"
      className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 border-y border-line-strong py-4 text-center text-[0.95rem] leading-snug text-ink sm:gap-x-6 lg:py-5"
    >
      {facts.map((f, i) => (
        <li key={f} className="flex items-center justify-center gap-4 sm:gap-6">
          {i > 0 ? <span aria-hidden="true" className="hidden size-1.5 rounded-full bg-champagne sm:block" /> : null}
          <span>{f}</span>
        </li>
      ))}
    </ul>
  );
}
