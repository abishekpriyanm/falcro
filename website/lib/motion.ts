// One set of timings for everything that moves on the page. The same values drive Tailwind's transitions (globals.css).
export const EASE = [0.25, 1, 0.5, 1] as const; // quick start, soft stop
export const QUICK = 0.2; // s: colour, small swaps
export const MOVE = 0.32; // s: things that open, close or change place
export const PILL = { type: "spring", stiffness: 400, damping: 34 } as const; // the marker that slides between choices
