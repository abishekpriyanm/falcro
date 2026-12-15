// Shared between the opening (components/intro.tsx) and the ring (components/mobius-stage.tsx): the opening moves these,
// and the ring draws itself somewhere between the logo's small ring (k = 0) and its place in the hero (k = 1).

// The ring inside the logo picture, in that picture's own pixels (510 × 440).
export const RING_AT = { x: 279.5, y: 258, outer: 167.3, inner: 117.2 };

export const ringIntro: {
  k: number;
  alpha: number;
  logo: { x: number; y: number; scale: number } | null; // the ring's centre on screen, and screen px per picture px
  hero: { x: number; y: number; a: number; b: number } | null; // the ring in the hero: centre, half width, half height
  redraw: (() => void) | null;
  sync: (() => void) | null; // layout-free fast update during intro zoom (no getBoundingClientRect)
} = { k: 1, alpha: 1, logo: null, hero: null, redraw: null, sync: null };

// Runs in <head>, before anything is painted. The opening plays once per visit (a browser tab), only when the home page
// opens at its top, and never for someone whose device asks for less motion. If the page's own script has not taken over after
// 4 seconds (a very slow connection), the cover goes away by itself.
export const INTRO_SCRIPT = `try{if(location.pathname==="/"){var d=document.documentElement,c=d.classList,s=sessionStorage;if(s.getItem("falcro-intro"))c.add("intro-seen");else{s.setItem("falcro-intro","1");if(!location.hash&&!matchMedia("(prefers-reduced-motion: reduce)").matches){c.add("intro-on","bird-away");performance.mark("falcro-intro");(new Image).src="/intro/bird.webp";setTimeout(function(){if(!c.contains("intro-live"))c.remove("intro-on","bird-away")},4000)}}}}catch(e){}`;

export type Key = { t: number; x: number; y: number; size: number; yaw: number; climb: number; roll: number; tilt: number };

// A smooth line through the keys: it leaves the first and passes the others without a stop, and comes to rest in the last.
export function along(keys: Key[], t: number): Omit<Key, "t"> {
  const n = keys.length - 1;
  const at = Math.min(Math.max(t, keys[0].t), keys[n].t);
  let i = 0;
  while (i < n - 1 && at > keys[i + 1].t) i++;
  const a = keys[i];
  const b = keys[i + 1];
  const span = b.t - a.t;
  const u = (at - a.t) / span;
  const u2 = u * u;
  const u3 = u2 * u;
  const value = (read: (k: Key) => number) => {
    const slope = (j: number) => {
      if (j === n) return 0;
      const from = keys[Math.max(0, j - 1)];
      const to = keys[j + 1];
      return (read(to) - read(from)) / (to.t - from.t);
    };
    return (2 * u3 - 3 * u2 + 1) * read(a) + (u3 - 2 * u2 + u) * span * slope(i) + (3 * u2 - 2 * u3) * read(b) + (u3 - u2) * span * slope(i + 1);
  };
  return {
    x: value((k) => k.x),
    y: value((k) => k.y),
    size: Math.exp(value((k) => Math.log(k.size))), // even steps in distance, not in pixels
    yaw: value((k) => k.yaw),
    climb: value((k) => k.climb),
    roll: value((k) => k.roll),
    tilt: value((k) => k.tilt),
  };
}
