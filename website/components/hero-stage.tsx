"use client";

import { useRef, type ReactNode } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP, ScrollTrigger);

/*
  Hero section wrapper: transparent, unclipped stage so the persistent MobiusStage canvas beneath it
  frames the headline cleanly with zero top/side cropping or bottom fade.
  On a phone the ring starts above the words and ends below them, so on its way it passes behind them: by then the
  headline and text have faded. The buttons have their own ground and stay.
*/
export default function HeroStage({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLElement>(null);
  useGSAP(
    () => {
      gsap.matchMedia().add("(max-width: 767px) and (prefers-reduced-motion: no-preference)", () => {
        gsap.utils.toArray<HTMLElement>("[data-hero-copy]", ref.current).forEach((el) => {
          // immediateRender off: until the scroll gets here the entrance owns the opacity
          gsap.fromTo(el, { opacity: 1 }, { opacity: 0, ease: "none", immediateRender: false, scrollTrigger: { trigger: ref.current, start: "top -110", end: "top -210", scrub: true } });
        });
      });
    },
    { scope: ref },
  );
  return (
    <section ref={ref} id="top" aria-labelledby="hero-h" className="relative z-[10]">
      {children}
    </section>
  );
}
