"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { motion, useMotionValue, useSpring } from "motion/react";
import { useStill } from "@/lib/use-still";

gsap.registerPlugin(useGSAP, ScrollTrigger);

// The bird of the logo in three pieces, cut along the logo's own gaps, in percent of the picture. Wing and head share
// the body, so those two overlap by a hair and no seam shows.
const CUT = {
  tail: "polygon(0% 58%, 44% 58%, 50.8% 56.2%, 52% 57.5%, 53.6% 61%, 52.5% 65.5%, 49% 69%, 41% 73.5%, 29% 82%, 0% 100%)",
  wing: "polygon(0% 0%, 100% 0%, 70% 44%, 71.4% 52%, 70.9% 59.5%, 62% 80%, 30% 82%, 41% 73.5%, 49% 69%, 52.5% 65.5%, 53.6% 61%, 52% 57.5%, 50.8% 56.2%, 44% 58%, 0% 58%)",
  head: "polygon(70% 40%, 100% 40%, 100% 80%, 61.6% 80%, 70.4% 59.5%, 71% 52%)",
};

/*
  Why Falcro: the mark puts itself together with scroll (CSS view-timeline where supported, GSAP ScrollTrigger fallback),
  then turns a little after the pointer. Beside it, what the name stands for.
*/
export default function WhyFalcro() {
  const still = useStill();
  const markWrap = useRef<HTMLDivElement>(null);
  const rx = useMotionValue(0);
  const ry = useMotionValue(0);
  const srx = useSpring(rx, { stiffness: 160, damping: 20 });
  const sry = useSpring(ry, { stiffness: 160, damping: 20 });

  useGSAP(
    () => {
      if (typeof CSS !== "undefined" && CSS.supports("(animation-timeline: view()) and (animation-range: entry)")) return;
      gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
        gsap.set("[data-whole]", { opacity: 0 });
        gsap.set("[data-parts]", { autoAlpha: 1 });
        gsap
          .timeline({
            defaults: { ease: "power1.out" },
            scrollTrigger: { trigger: markWrap.current, start: "top 95%", end: "top 28%", scrub: 0.35 },
          })
          .from("[data-part=ring]", { rotation: -110, scale: 0.86, opacity: 0, duration: 0.96 }, 0)
          .from("[data-part=tail]", { xPercent: -26, yPercent: 6, opacity: 0, duration: 0.72 }, 0.28)
          .from("[data-part=wing]", { rotation: 34, scale: 0.62, opacity: 0, duration: 0.84 }, 0.48)
          .from("[data-part=head]", { xPercent: 16, yPercent: -3, opacity: 0, duration: 0.68 }, 0.76)
          .to("[data-whole]", { opacity: 1, duration: 0.14, ease: "none" }, 1.32)
          .to("[data-parts]", { autoAlpha: 0, duration: 0.12, ease: "none" }, 1.42)
          .fromTo(".shine > i", { x: 0, xPercent: -130, skewX: -18 }, { xPercent: 330, skewX: -18, duration: 0.64, ease: "power1.inOut" }, 1.36);
      });
    },
    { scope: markWrap },
  );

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
          data-why-mark
          onPointerMove={onMove}
          onPointerLeave={reset}
          className="relative mx-auto w-[min(62vw,19rem)] [perspective:900px] lg:w-full lg:max-w-[26rem]"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-6 -z-10 rounded-full bg-[radial-gradient(closest-side,rgb(216_167_92/0.22),transparent_72%)]"
          />
          <motion.div style={still ? undefined : { rotateX: srx, rotateY: sry }} className="relative will-change-transform">
            <img
              data-whole
              src="/falcro-mark.png"
              alt="The Falcro mark: a bronze bird flying through a ring"
              width={510}
              height={440}
              className="mx-auto block h-auto w-full drop-shadow-[0_18px_28px_rgb(60_40_10/0.14)]"
            />
            <div data-parts aria-hidden="true" className="invisible absolute inset-0 [&_img]:absolute [&_img]:inset-0 [&_img]:size-full">
              <img data-part="ring" src="/intro/arcs.webp" alt="" loading="lazy" style={{ transformOrigin: "54.8% 58.6%" }} />
              <img data-part="tail" src="/intro/bird.webp" alt="" loading="lazy" style={{ clipPath: CUT.tail, transformOrigin: "52% 61%" }} />
              <img data-part="wing" src="/intro/bird.webp" alt="" loading="lazy" style={{ clipPath: CUT.wing, transformOrigin: "60% 66%" }} />
              <img data-part="head" src="/intro/bird.webp" alt="" loading="lazy" style={{ clipPath: CUT.head, transformOrigin: "70% 56%" }} />
            </div>
            <span aria-hidden="true" className="shine absolute inset-0">
              <i />
            </span>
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
