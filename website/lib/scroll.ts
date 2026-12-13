import type Lenis from "lenis";

// One shared Lenis instance, so links that scroll in code (a service's quote link) use the same smooth scroll.
let lenis: Lenis | null = null;
export const setLenis = (l: Lenis | null) => {
  lenis = l;
};

// Stops where the browser's own links stop: the page's scroll-padding-top (globals.css) leaves room for the menu.
// Lenis counts that padding too, and any scroll-margin, so it needs no offset here.
export function scrollToId(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  // Lenis measures from where it last saw the page. If the browser has just moved it (giving focus back to the menu
  // button does that), Lenis has not heard yet, so add the difference.
  if (lenis) lenis.scrollTo(el, { offset: lenis.actualScroll - lenis.animatedScroll });
  else {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  }
}

// The same to an exact place, in px from the top of the page. The browser's own smooth scroll must not be used while
// Lenis runs: if the page is still gliding from the mouse wheel, Lenis overrides it on every frame.
export function scrollToY(y: number) {
  if (lenis) lenis.scrollTo(y);
  else window.scrollTo({ top: y, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
}
