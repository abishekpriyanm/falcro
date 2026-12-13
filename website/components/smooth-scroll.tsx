"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import { scrollToId, setLenis } from "@/lib/scroll";

// Lenis on the whole page, for mouse and trackpad only: off for reduced motion and on touch screens,
// where the phone's own scroll is already the right feel.
export default function SmoothScroll() {
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const coarse = window.matchMedia("(pointer: coarse)").matches;
    if (reduce || coarse) return;

    const lenis = new Lenis({ lerp: 0.1, wheelMultiplier: 0.95 });
    setLenis(lenis);
    let raf = 0;
    const loop = (t: number) => {
      lenis.raf(t);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    // Plain links to a place on this page scroll smoothly too. Not with Lenis's own "anchors" option: that also scrolls
    // for links that already scroll in code, and the two scrolls together can stop in the wrong place.
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const link = (e.target as Element).closest?.<HTMLAnchorElement>("a[href*='#']");
      if (link && link.host === location.host && link.pathname === location.pathname) scrollToId(decodeURIComponent(link.hash.slice(1)));
    };
    window.addEventListener("click", onClick);
    return () => {
      window.removeEventListener("click", onClick);
      cancelAnimationFrame(raf);
      lenis.destroy();
      setLenis(null);
    };
  }, []);
  return null;
}
