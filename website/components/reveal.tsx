// For things that fade in when they first scroll into view (the steps in process.tsx). They also carry data-reveal, and
// the layout's <noscript> style shows them at once when scripts are off, so no text waits on an animation.

// With reduced motion, whatever waits to fade in is simply there. This is CSS on purpose: the server always sends the
// waiting state, so choosing it in code would leave the text hidden until scripts run, or for good.
export const SHOWN_WHEN_STILL = "motion-reduce:opacity-100! motion-reduce:transform-none!";

export const staggerItem = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: 0.7, ease: [0.16, 1, 0.3, 1] as const } },
};
