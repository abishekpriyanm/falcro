"use client";

import { useRef, type ReactNode } from "react";
import { cn } from "@/lib/utils";

// After React Bits' SpotlightCard: a soft champagne light follows the cursor inside the card (mouse only).
export default function SpotlightCard({ children, className, as: Tag = "div", id }: { children: ReactNode; className?: string; as?: "div" | "article" | "li"; id?: string }) {
  const ref = useRef<HTMLElement>(null);
  const onMove = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse" || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    ref.current.style.setProperty("--sx", `${e.clientX - r.left}px`);
    ref.current.style.setProperty("--sy", `${e.clientY - r.top}px`);
  };
  return (
    <Tag
      // @ts-expect-error polymorphic ref
      ref={ref}
      id={id}
      onPointerMove={onMove}
      className={cn(
        "group/spot relative isolate overflow-hidden rounded-card border border-line bg-raised transition-[box-shadow,border-color] duration-500 ease-out-quart hover:border-line-strong hover:shadow-soft",
        "before:pointer-events-none before:absolute before:inset-0 before:-z-10 before:opacity-0 before:transition-opacity before:duration-500 before:content-[''] hover:before:opacity-100",
        "before:bg-[radial-gradient(420px_circle_at_var(--sx,50%)_var(--sy,0%),rgb(184_149_94/0.13),transparent_65%)]",
        className,
      )}
    >
      {children}
    </Tag>
  );
}
