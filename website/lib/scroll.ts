import gsap from "gsap";
import type Lenis from "lenis";

// One shared Lenis instance, so links that scroll in code (a service's quote link) use the same smooth scroll.
let lenis: Lenis | null = null;
export const setLenis = (l: Lenis | null) => {
  lenis = l;
};

// True while a link or a button is taking the page somewhere. Our work must not stop such a journey half way.
let glidesUntil = 0;
let tween: gsap.core.Tween | null = null;
const arrived = () => {
  glidesUntil = 0;
};
export const isGliding = () => performance.now() < glidesUntil;
export const stopGlide = () => {
  arrived();
  tween?.kill();
};

// Stops where the browser's own links stop: the page's scroll-padding-top (globals.css) leaves room for the menu.
// Lenis counts that padding too, and any scroll-margin, so it needs no offset here.
export function scrollToId(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  glidesUntil = performance.now() + 2500;
  // Lenis measures from where it last saw the page. If the browser has just moved it (giving focus back to the menu
  // button does that), Lenis has not heard yet, so add the difference.
  if (lenis) lenis.scrollTo(el, { offset: lenis.actualScroll - lenis.animatedScroll, onComplete: arrived });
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

// The same in an exact time, for a move that other things wait for.
export function glideTo(y: number, seconds: number) {
  glidesUntil = performance.now() + seconds * 1000 + 200;
  tween?.kill();
  const ease = (t: number) => 1 - Math.pow(1 - t, 3.4);
  if (lenis) lenis.scrollTo(y, { duration: seconds, easing: ease, force: true, onComplete: arrived });
  else {
    const at = { y: window.scrollY };
    tween = gsap.to(at, { y, duration: seconds, ease, onUpdate: () => window.scrollTo({ top: at.y, behavior: "instant" }), onComplete: arrived });
  }
}
