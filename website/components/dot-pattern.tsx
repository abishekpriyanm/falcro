import { useId } from "react";
import { cn } from "@/lib/utils";

// After Magic UI's Dot Pattern: champagne dots at low opacity, faded out toward the edges with a mask.
export default function DotPattern({ className, gap = 22, r = 1.1 }: { className?: string; gap?: number; r?: number }) {
  const id = useId();
  return (
    <svg aria-hidden className={cn("pointer-events-none absolute inset-0 h-full w-full", className)}>
      <defs>
        <pattern id={id} width={gap} height={gap} patternUnits="userSpaceOnUse">
          <circle cx={gap / 2} cy={gap / 2} r={r} fill="var(--color-champagne)" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  );
}
