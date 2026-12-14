import type { ReactNode } from "react";

/*
  Hero section wrapper: transparent, unclipped stage so the persistent MobiusStage canvas beneath it
  frames the headline cleanly with zero top/side cropping or bottom fade.
*/
export default function HeroStage({ children }: { children: ReactNode }) {
  return (
    <section id="top" aria-labelledby="hero-h" className="relative z-[10]">
      {children}
    </section>
  );
}
