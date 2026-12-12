"use client";

import { AnimatePresence, motion } from "motion/react";
import { Sparkles } from "lucide-react";
import type { Business, Row } from "@/lib/demo";
import { useStill } from "@/lib/use-still";
import { cn } from "@/lib/utils";

/*
  Stage 3 ("Run the business"): the owner's list, live counter, and prepared example answers.
  #try-owner marks the card for scroll/visibility; #try-owner-list marks the list; #try-order-to marks the heading where the order dot lands.
*/
export default function Owner({
  b,
  name,
  rows,
  count,
  arrived,
  question,
  onAsk,
}: {
  b: Business;
  name: string;
  rows: Row[];
  count: number;
  arrived: boolean;
  question: number;
  onAsk: (i: number) => void;
}) {
  const reduce = useStill();
  const activeAnswer = b.questions[question]?.a ?? "";

  return (
    <article id="try-owner" className="flex min-w-0 flex-col rounded-card border border-line bg-raised p-5 shadow-soft sm:p-6">
      <div className="flex items-center gap-3">
        <span className="grid size-8 shrink-0 place-items-center rounded-full border border-champagne bg-champagne-wash/75 font-mono text-[13px] font-medium text-champagne-ink tabular">
          3
        </span>
        <span className="eyebrow !text-[13px]">Run the business</span>
      </div>
      <h3 className="mt-3 text-[clamp(1.3rem,2vw,1.65rem)] leading-[1.2] text-ink">
        {b.words.owner}
      </h3>

      <figure className="mt-5 flex min-w-0 flex-1 flex-col justify-between">
        <div className="flex min-w-0 flex-1 flex-col gap-3.5 rounded-inner border border-line-strong bg-bg p-4 sm:p-5">
          {/* Business header & live counter */}
          <div className="min-w-0 space-y-2">
            <p className="font-display text-[14px] font-bold [overflow-wrap:anywhere] text-ink-soft">{name}</p>
            <div
              className={cn(
                "relative flex items-center justify-between gap-3 overflow-hidden rounded-inner border px-3.5 py-2.5 transition-colors duration-300",
                arrived ? "border-champagne bg-champagne-wash" : "border-line bg-raised",
              )}
            >
              {arrived && !reduce ? (
                <motion.span
                  aria-hidden="true"
                  initial={{ opacity: 0.9 }}
                  animate={{ opacity: 0 }}
                  transition={{ duration: 1.05, ease: [0.16, 1, 0.3, 1] }}
                  className="pointer-events-none absolute inset-0 bg-champagne/30 ring-1 ring-inset ring-champagne"
                />
              ) : null}
              <span className="relative text-[13.5px] text-ink-soft">{b.counter.label}</span>
              <span className="relative inline-flex min-w-[2.5ch] justify-end overflow-hidden py-0.5">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.span
                    key={`${b.id}-${count}`}
                    initial={reduce || !arrived ? false : { opacity: 0, y: -8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={reduce ? { opacity: 0 } : { opacity: 0, y: 8 }}
                    transition={reduce ? { duration: 0 } : { duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                    className="inline-block font-display text-[1.25rem] leading-none font-bold text-ink tabular"
                  >
                    {count}
                  </motion.span>
                </AnimatePresence>
              </span>
            </div>
          </div>

          {/* Orders / appointments list (fixed 4-row space so nothing below jumps) */}
          <div className="min-w-0">
            <h4 id="try-order-to" className="font-display text-[15.5px] font-bold text-ink">
              {b.ownerTitle}
            </h4>

            <ul
              id="try-owner-list"
              className="mt-2 grid min-h-[236px] grid-rows-4 divide-y divide-line overflow-hidden rounded-inner border border-line bg-raised"
            >
              {rows.map((r) => {
                const isNew = r.who === "You" && r.state === "New";
                return (
                  <motion.li
                    key={`${b.id}-${r.who}-${r.state === "New" ? "new" : "base"}`}
                    layout={reduce ? false : "position"}
                    initial={isNew && !reduce ? { opacity: 0, y: -6 } : false}
                    animate={{ opacity: 1, y: 0 }}
                    transition={
                      reduce
                        ? { duration: 0 }
                        : isNew
                          ? { duration: 0.3, ease: [0.16, 1, 0.3, 1] }
                          : { duration: 0.32, ease: [0.16, 1, 0.3, 1] }
                    }
                    className={cn(
                      "relative flex min-h-[54px] min-w-0 items-center justify-between gap-3 overflow-hidden px-3.5 py-2.5",
                      isNew ? "z-10 bg-champagne-wash" : "z-0 bg-raised",
                    )}
                  >
                    {isNew && !reduce ? (
                      <motion.span
                        aria-hidden="true"
                        initial={{ opacity: 1 }}
                        animate={{ opacity: 0 }}
                        transition={{ duration: 1.05, ease: [0.16, 1, 0.3, 1] }}
                        className="pointer-events-none absolute inset-0 bg-champagne/35 ring-1 ring-inset ring-champagne"
                      />
                    ) : null}
                    <span className="relative min-w-0 flex-1 text-[14px] leading-snug text-ink">
                      <span className="font-medium">{r.who}</span>{" "}
                      <span className="text-ink-soft">· {r.what}</span>
                    </span>
                    <span
                      className={cn(
                        "relative shrink-0 rounded-full px-2.5 py-0.5 text-[13px]",
                        isNew
                          ? "bg-champagne font-medium text-ink"
                          : "border border-line-strong bg-bg text-ink-soft",
                      )}
                    >
                      {r.state}
                    </span>
                  </motion.li>
                );
              })}

              {!arrived ? (
                <li
                  key={`${b.id}-waiting`}
                  className="flex min-h-[54px] min-w-0 items-center justify-center bg-surface/55 px-3.5 py-2.5 text-center text-[13.5px] leading-snug text-ink-soft"
                >
                  {b.words.waiting}
                </li>
              ) : null}
            </ul>
          </div>

          {/* Prepared assistant answers (no network calls, no free-text input) */}
          <div className="min-w-0 border-t border-line pt-3.5">
            <div className="flex items-center gap-2">
              <span
                aria-hidden="true"
                className="grid size-6 shrink-0 place-items-center rounded-full bg-champagne-wash text-champagne-ink"
              >
                <Sparkles className="size-3.5" strokeWidth={2} />
              </span>
              <span className="font-mono text-[13px] font-medium tracking-[0.06em] text-champagne-ink uppercase">
                Example answers
              </span>
            </div>
            <p className="mt-1.5 text-[13.5px] leading-snug text-ink-soft">
              Your assistant answers customers for you. Tap a question.
            </p>

            <div className="mt-2.5 flex flex-wrap gap-2">
              {b.questions.map((q, i) => {
                const active = i === question;
                return (
                  <button
                    key={q.q}
                    type="button"
                    aria-pressed={active}
                    onClick={() => onAsk(i)}
                    className={cn(
                      "min-h-11 cursor-pointer rounded-full border px-3.5 py-2 text-left text-[13.5px] leading-snug transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink",
                      active
                        ? "border-champagne bg-champagne-wash font-medium text-ink"
                        : "border-line-strong bg-raised text-ink hover:border-champagne/70 hover:bg-champagne-wash/40",
                    )}
                  >
                    {q.q}
                  </button>
                );
              })}
            </div>

            <div
              key={b.id}
              aria-live="polite"
              className="mt-2.5 rounded-inner rounded-tl-[4px] border border-line bg-raised px-3.5 py-3 text-[14px] leading-relaxed text-ink"
            >
              {activeAnswer}
            </div>
          </div>
        </div>

        <figcaption className="mt-4 text-[13.5px] text-slate">Example screen, with invented names and numbers.</figcaption>
      </figure>
    </article>
  );
}
