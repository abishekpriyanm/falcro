"use client";

import { useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";

export default function Stage() {
  const stage = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const element = stage.current!;
    const cancel = () => document.documentElement.classList.remove("study-loading");
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    let disposed = false;
    let release: (() => void) | undefined;
    const update = async () => {
      release?.();
      release = undefined;
      if (motion.matches) return cancel();
      try {
        const { mount } = await import("./scene");
        if (!disposed && !motion.matches && !release) release = mount(element);
      } catch (error) {
        cancel();
        console.warn("Using the static Falcro mark", error);
      }
    };
    update();
    motion.addEventListener("change", update);
    return () => {
      disposed = true;
      motion.removeEventListener("change", update);
      release?.();
    };
  }, []);
  return (
    <div className="stage" ref={stage}>
      <Button variant="secondary" type="button" onClick={() => document.documentElement.classList.remove("study-loading")}>Skip intro</Button>
    </div>
  );
}
