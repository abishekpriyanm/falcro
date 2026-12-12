"use client";

import { useSyncExternalStore } from "react";

// True while the visitor's device asks for reduced motion. Motion's own hook reads the setting once; this one also
// follows a change made while the page is open, and starts as false on the server so the first render always matches.
const QUERY = "(prefers-reduced-motion: reduce)";
const watch = (changed: () => void) => {
  const q = window.matchMedia(QUERY);
  q.addEventListener("change", changed);
  return () => q.removeEventListener("change", changed);
};
export const useStill = () => useSyncExternalStore(watch, () => window.matchMedia(QUERY).matches, () => false);
