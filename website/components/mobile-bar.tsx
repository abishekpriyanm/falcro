"use client";

import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { ArrowRight, Phone } from "lucide-react";
import { company } from "@/lib/content";
import { scrollToId } from "@/lib/scroll";
import { Button } from "./ui/button";
import { EASE } from "@/lib/motion";

/*
  A call and quote bar for phones only. It shows once the hero has scrolled away, and steps aside while the quote
  section or the footer is on screen. If the page has no hero or quote section (the 404 page), it stays hidden.
*/
export default function MobileBar() {
  const reduce = useReducedMotion();
  const [seen, setSeen] = useState({ top: true, quote: false, footer: false, ready: false });

  useEffect(() => {
    const top = document.getElementById("top");
    const quote = document.getElementById("quote");
    const footer = document.querySelector("footer");
    if (!top || !quote) return;
    const watch = (el: Element, key: "top" | "quote" | "footer") => {
      const io = new IntersectionObserver(([e]) => setSeen((s) => ({ ...s, [key]: e.isIntersecting, ready: true })));
      io.observe(el);
      return io;
    };
    const observers = [watch(top, "top"), watch(quote, "quote"), ...(footer ? [watch(footer, "footer")] : [])];
    return () => observers.forEach((o) => o.disconnect());
  }, []);

  const show = seen.ready && !seen.top && !seen.quote && !seen.footer;

  return (
    <motion.div
      aria-hidden={!show}
      inert={!show}
      initial={false}
      animate={{ y: show ? 0 : 24, opacity: show ? 1 : 0 }}
      transition={reduce ? { duration: 0.01 } : { duration: 0.28, ease: EASE }}
      style={{ paddingBottom: "max(0.75rem, env(safe-area-inset-bottom))", pointerEvents: show ? "auto" : "none" }}
      className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-bg px-4 pt-3 max-[359px]:px-3 shadow-[0_-10px_30px_-18px_rgb(22_24_27/0.25)] sm:hidden"
    >
      <div className="grid grid-cols-[auto_1fr] gap-2.5">
        <Button asChild variant="secondary" size="md" className="px-5 max-[359px]:px-3.5">
          <a href={`tel:${company.phone.replace(/\s+/g, "")}`}>
            <Phone className="size-4" strokeWidth={1.75} aria-hidden />
            Call us
          </a>
        </Button>
        <Button asChild size="md" className="max-[359px]:px-3">
          <a
            href="#quote"
            onClick={(e) => {
              e.preventDefault();
              scrollToId("quote");
            }}
          >
            Get a free quote
            <ArrowRight className="size-4 transition-transform duration-300 ease-out-quart group-hover/btn:translate-x-0.5" strokeWidth={1.75} aria-hidden />
          </a>
        </Button>
      </div>
    </motion.div>
  );
}
