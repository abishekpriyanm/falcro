import { cn } from "@/lib/utils";

// After Magic UI's Border Beam: a thin champagne light runs once round the tile's edge, on hover only.
// Pure CSS (a conic gradient in a masked border box), shown by the parent's `group` hover.
export default function BorderBeam({ className }: { className?: string }) {
  return (
    <span
      aria-hidden
      className={cn(
        "border-beam pointer-events-none absolute inset-0 rounded-[inherit] opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-within:opacity-100",
        className,
      )}
    />
  );
}
