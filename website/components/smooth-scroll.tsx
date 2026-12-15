"use client";

import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { scrollToId, setLenis } from "@/lib/scroll";

gsap.registerPlugin(ScrollTrigger);

// Lenis on the whole page, for mouse and trackpad only: off for reduced motion and on touch screens,
// where the phone's own scroll is already the right feel.
export default function SmoothScroll() {
  // GSAP's scroll scenes measure the page once. Opening a service or the live example moves everything below it, so
  // measure again whenever the page has changed its height.
  useEffect(() => {
    let timer = 0;
    let height = document.body.offsetHeight;
    const ro = new ResizeObserver(() => {
      if (document.body.offsetHeight === height) return;
      height = document.body.offsetHeight;
      window.clearTimeout(timer);
      timer = window.setTimeout(() => ScrollTrigger.refresh(), 180);
    });
    ro.observe(document.body);
    return () => {
      window.clearTimeout(timer);
      ro.disconnect();
    };
  }, []);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const coarse = window.matchMedia("(pointer: coarse)").matches;
    if (reduce || coarse) return;

    const lenis = new Lenis({ lerp: 0.085, wheelMultiplier: 0.9 });
    setLenis(lenis);
    lenis.on("scroll", ScrollTrigger.update);
    let raf = 0;
    const loop = (t: number) => {
      lenis.raf(t);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    // Plain links to a place on this page scroll smoothly too. Not with Lenis's own "anchors" option: that also scrolls
    // for links that already scroll in code, and the two scrolls together can stop in the wrong place.
    let clickedAt = -Infinity;
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const link = (e.target as Element).closest?.<HTMLAnchorElement>("a[href*='#']");
      if (!link || link.host !== location.host || link.pathname !== location.pathname) return;
      clickedAt = performance.now();
      scrollToId(decodeURIComponent(link.hash.slice(1)));
    };
    // Back or Forward ends any glide, and the browser then puts the page where it belongs. A plain link fires this
    // event too, straight after its click, and must keep its glide.
    const onPopState = () => {
      if (performance.now() - clickedAt < 100) return;
      lenis.stop();
      lenis.start();
    };
    window.addEventListener("click", onClick);
    window.addEventListener("popstate", onPopState);
    return () => {
      window.removeEventListener("popstate", onPopState);
      window.removeEventListener("click", onClick);
      cancelAnimationFrame(raf);
      lenis.destroy();
      setLenis(null);
    };
  }, []);
  return null;
}
