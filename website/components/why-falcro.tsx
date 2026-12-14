"use client";

import { useRef } from "react";
import { motion, useMotionValue, useSpring } from "motion/react";
import { useStill } from "@/lib/use-still";

/*
  Why Falcro: the bronze emblem responds subtly to the pointer, beside what the name stands for.
*/
export default function WhyFalcro() {
  const still = useStill();
  const markWrap = useRef<HTMLDivElement>(null);
  const rx = useMotionValue(0);
  const ry = useMotionValue(0);
  const srx = useSpring(rx, { stiffness: 160, damping: 20 });
  const sry = useSpring(ry, { stiffness: 160, damping: 20 });

  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (still || e.pointerType !== "mouse" || !markWrap.current) return;
    const rect = markWrap.current.getBoundingClientRect();
    const nx = (e.clientX - (rect.left + rect.width / 2)) / (rect.width / 2);
    const ny = (e.clientY - (rect.top + rect.height / 2)) / (rect.height / 2);
    ry.set(nx * 9);
    rx.set(-ny * 9);
  };

  const reset = () => {
    rx.set(0);
    ry.set(0);
  };

  return (
    <div className="grid items-center gap-x-16 gap-y-10 lg:grid-cols-12">
      <div className="lg:col-span-5">
        <div
          ref={markWrap}
          onPointerMove={onMove}
          onPointerLeave={reset}
          className="relative mx-auto w-[min(62vw,19rem)] [perspective:900px] lg:w-full lg:max-w-[26rem]"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-6 -z-10 rounded-full bg-[radial-gradient(closest-side,rgb(216_167_92/0.22),transparent_72%)]"
          />
          <motion.div style={still ? undefined : { rotateX: srx, rotateY: sry }} className="will-change-transform">
            <img
              src="/falcro-mark.png"
              alt="The Falcro mark: a bronze bird flying through a ring"
              width={510}
              height={440}
              className="mx-auto block h-auto w-full drop-shadow-[0_18px_28px_rgb(60_40_10/0.14)]"
            />
          </motion.div>
        </div>
      </div>

      <div className="lg:col-span-7">
        <h2 id="why-h" className="text-[clamp(1.9rem,3.5vw,2.85rem)] leading-[1.08] tracking-[-0.03em] text-ink">
          <span className="sm:block">Fast like the falcon.</span> <span className="sm:block">Knowledgeable like the crow.</span>
        </h2>
        <p className="mt-4 max-w-[46ch] text-[1.08rem] text-ink-soft">
          Our name is Fal and Cro, and it is the standard we hold ourselves to.
        </p>
      </div>
    </div>
  );
}
