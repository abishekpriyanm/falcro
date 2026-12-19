import { glideTo, isGliding, stopGlide } from "./scroll.ts";

// Each phone card occupies one sticky viewport, independent of browser toolbar changes.
export function mobileBeltPosition(rect: Pick<DOMRect, "top" | "height">, count: number) {
  return Math.max(0, Math.min(count - 1, -rect.top * count / Math.max(1, rect.height)));
}

// Our work on a wide screen: one scroll moves one project, and it always comes to rest in the middle.
// The section is pinned for a while (components/work.tsx); in that stretch each project has its own resting place in the
// page. A wheel, trackpad or key movement goes to the next one, however hard it was. Before the first project and after
// the last, the page scrolls as everywhere else.

export const GLIDE_START = 0.1; // share of the pinned stretch before the first resting place
export const GLIDE_END = 0.9; // and up to the last

export type Stretch = { top: number; travel: number; stops: number[] };

export function stretchOf(section: HTMLElement, count: number): Stretch {
  const top = window.scrollY + section.getBoundingClientRect().top;
  const travel = Math.max(1, section.offsetHeight - window.innerHeight);
  const last = Math.max(1, count - 1);
  return { top, travel, stops: Array.from({ length: count }, (_, i) => Math.round(top + travel * (GLIDE_START + (i / last) * (GLIDE_END - GLIDE_START)))) };
}

// The next resting place from y in this direction, or -1 when the page should simply scroll on.
export function nextStop(stops: number[], y: number, dir: 1 | -1): number {
  const near = 6;
  if (dir > 0) return stops.findIndex((s) => s > y + near);
  for (let i = stops.length - 1; i >= 0; i--) if (stops[i] < y - near) return i;
  return -1;
}

const MOVE = 0.95; // s
const QUIET = 130; // ms without a wheel event: the gesture is over

export function beltSteps(section: HTMLElement, count: number) {
  let busyUntil = 0; // the belt is moving
  let spent = false; // this gesture has had its move: the rest of it (a trackpad coasts for a second) is ignored
  let lastWheel = 0;
  let lastSize = 0;
  let startedAt = 0;
  let touching = false;
  let idle = 0;
  let before = window.scrollY;

  const go = (y: number) => {
    const now = performance.now();
    busyUntil = now + MOVE * 1000;
    startedAt = now;
    spent = true;
    glideTo(y, MOVE);
  };

  const onWheel = (e: WheelEvent) => {
    if (e.ctrlKey || !e.deltaY || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
    if ((e.target as Element).closest?.("[role=dialog]") || document.body.hasAttribute("data-scroll-locked")) return;
    const now = performance.now();
    const size = Math.abs(e.deltaY) * (e.deltaMode ? 30 : 1);
    // A new gesture: after a pause, or suddenly stronger, or a mouse wheel that keeps turning evenly. A trackpad's glide
    // only fades, so it never counts.
    const fresh = now - lastWheel > QUIET || (size > 24 && size > lastSize * 1.7) || (size >= 40 && size >= lastSize && now - startedAt > 1400);
    lastWheel = now;
    lastSize = size;
    if (fresh && now >= busyUntil) spent = false;

    const { top, travel, stops } = stretchOf(section, count);
    const y = window.scrollY;
    const inside = y >= top - 2 && y <= top + travel + 2;
    if (!inside && now >= busyUntil) return;
    if (spent || now < busyUntil) {
      e.preventDefault();
      e.stopPropagation();
      return;
    }
    const i = nextStop(stops, y, e.deltaY > 0 ? 1 : -1);
    if (i < 0) return; // past the last project, or before the first
    e.preventDefault();
    e.stopPropagation();
    go(stops[i]);
  };

  const onKey = (e: KeyboardEvent) => {
    if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || document.body.hasAttribute("data-scroll-locked")) return;
    const space = e.key === " ";
    const dir = e.key === "ArrowDown" || e.key === "PageDown" || (space && !e.shiftKey) ? 1 : e.key === "ArrowUp" || e.key === "PageUp" || (space && e.shiftKey) ? -1 : 0;
    if (!dir || (e.target as Element).closest?.(space ? "a,button,input,textarea,select,summary,[role=combobox]" : "input,textarea,select,[role=combobox],[role=listbox]")) return;
    const { top, travel, stops } = stretchOf(section, count);
    const y = window.scrollY;
    if (y < top - 2 || y > top + travel + 2) return;
    const i = nextStop(stops, y, dir);
    if (i < 0) return;
    e.preventDefault();
    if (performance.now() >= busyUntil) go(stops[i]);
  };

  // Coming in from above or below with a hard scroll: stop at the first project met, instead of flying past.
  const onScroll = () => {
    const y = window.scrollY;
    const from = before;
    before = y;
    window.clearTimeout(idle);
    const now = performance.now();
    if (now < busyUntil || isGliding()) return;
    const { top, travel, stops } = stretchOf(section, count);
    if (now - lastWheel < 1200 && !touching) {
      if (from < top && y >= top) return go(stops[0]);
      if (from > top + travel && y <= top + travel) return go(stops[stops.length - 1]);
    }
    // Moved by hand (a scrollbar, a finger on a tablet): once it rests between two projects, finish the move.
    idle = window.setTimeout(() => {
      const at = window.scrollY;
      if (touching || isGliding() || at <= stops[0] + 6 || at >= stops[stops.length - 1] - 6) return;
      const near = stops.reduce((a, b) => (Math.abs(b - at) < Math.abs(a - at) ? b : a));
      if (Math.abs(near - at) > 6) go(near);
    }, 170);
  };

  const onTouch = (e: TouchEvent) => {
    touching = e.touches.length > 0;
    if (touching) {
      busyUntil = 0;
      stopGlide();
    } else onScroll();
  };

  window.addEventListener("wheel", onWheel, { capture: true, passive: false });
  window.addEventListener("keydown", onKey);
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("touchstart", onTouch, { passive: true });
  window.addEventListener("touchend", onTouch, { passive: true });
  window.addEventListener("touchcancel", onTouch, { passive: true });
  return () => {
    window.clearTimeout(idle);
    window.removeEventListener("wheel", onWheel, { capture: true });
    window.removeEventListener("keydown", onKey);
    window.removeEventListener("scroll", onScroll);
    window.removeEventListener("touchstart", onTouch);
    window.removeEventListener("touchend", onTouch);
    window.removeEventListener("touchcancel", onTouch);
  };
}
