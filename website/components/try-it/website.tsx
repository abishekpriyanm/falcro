"use client";

import { useEffect, useRef } from "react";
import { ArrowDown, ArrowRight, Check, Lock } from "lucide-react";
import { initials, type Business } from "@/lib/demo";
import { cn } from "@/lib/utils";
import { Banner } from "./business-art";

/*
  Stage 2 ("Win the customer"): a small interactive website for the chosen business.
  The last two rows never change size: the chosen item and the order button become the confirmation and the button
  that goes to the owner's screen. #try-order-from, where the travelling order starts, is on the order button and then
  on the confirmation.
*/

const DOUBLE_CLICK = 500; // ms
const MAIN_BUTTON =
  "h-[58px] w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-champagne px-4 text-[15px] font-medium text-ink shadow-[inset_0_1px_0_rgb(255_255_255/0.28),0_10px_24px_-14px_rgb(138_95_36/0.65)] transition-[background-color,box-shadow,transform] duration-200 hover:bg-champagne-hover active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-ink";

export default function Website({
  b,
  name,
  item,
  sent,
  waiting,
  arrived,
  onItem,
  onSend,
  onSee,
  onReset,
}: {
  b: Business;
  name: string;
  item: number;
  sent: boolean;
  waiting: boolean; // sent, but the owner's list is not in sight yet
  arrived: boolean;
  onItem: (i: number) => void;
  onSend: () => void;
  onSee: () => void;
  onReset: () => void;
}) {
  const monogram = initials(name) || "S";
  const buttonRef = useRef<HTMLButtonElement>(null);
  const confirmRef = useRef<HTMLDivElement>(null);
  const sentAt = useRef(0);
  const pendingFocus = useRef<"confirm" | "button" | null>(null);

  useEffect(() => {
    if (sent && pendingFocus.current === "confirm") {
      pendingFocus.current = null;
      confirmRef.current?.focus({ preventScroll: true });
    } else if (!sent && pendingFocus.current === "button") {
      pendingFocus.current = null;
      buttonRef.current?.focus({ preventScroll: true });
    }
  }, [sent]);

  const handleSend = () => {
    sentAt.current = performance.now();
    pendingFocus.current = "confirm";
    onSend();
  };

  // new buttons take the order button's place, so the second half of a double click must not press them
  const tooSoon = () => performance.now() - sentAt.current < DOUBLE_CLICK;

  const handleSee = () => {
    if (tooSoon()) return;
    // this button goes once the order sets off, so keep the keyboard's place beside it
    confirmRef.current?.focus({ preventScroll: true });
    onSee();
  };

  const handleReset = () => {
    if (tooSoon()) return;
    pendingFocus.current = "button";
    onReset();
  };

  const selected = b.items[item] ?? b.items[0];

  return (
    <article className="flex min-w-0 flex-col rounded-card border border-line bg-raised p-5 shadow-soft sm:p-6">
      <div className="flex items-center gap-3">
        <span className="grid size-8 shrink-0 place-items-center rounded-full border border-champagne bg-champagne-wash/75 font-mono text-[13px] font-medium text-champagne-ink tabular">
          2
        </span>
        <span className="eyebrow !text-[13px]">Win the customer</span>
      </div>
      <h3 className="mt-3 text-[clamp(1.3rem,2vw,1.65rem)] leading-[1.2] text-ink">
        {b.words.website}
      </h3>

      <figure className="mt-5 flex min-w-0 flex-1 flex-col justify-between">
        <div className="flex min-w-0 flex-1 flex-col overflow-hidden rounded-inner border border-line-strong bg-bg">
          {/* Browser bar showing the business name, never a made-up web address */}
          <div className="flex min-w-0 items-center gap-2 border-b border-line bg-surface/80 px-3.5 py-2.5">
            <div aria-hidden="true" className="flex shrink-0 items-center gap-1.5">
              {[0, 1, 2].map((dot) => (
                <span key={dot} className="size-2.5 rounded-full bg-line-strong" />
              ))}
            </div>
            <div className="flex min-w-0 flex-1 items-center gap-1.5 rounded-full border border-line bg-raised px-3 py-1 text-[13px] text-ink">
              <Lock className="size-3.5 shrink-0 text-champagne-ink" strokeWidth={2} aria-hidden="true" />
              <span className="min-w-0 truncate font-medium">{name}</span>
            </div>
          </div>

          <Banner id={b.id} />

          <div className="flex min-w-0 flex-1 flex-col gap-4 p-4 sm:p-5">
            <div className="flex min-w-0 flex-1 flex-col">
              <div className="flex min-w-0 items-start gap-3 border-b border-line pb-4">
                <span
                  aria-hidden="true"
                  className="grid size-10 shrink-0 place-items-center rounded-inner bg-ink font-display text-[13.5px] font-bold text-[#f3d9a4]"
                >
                  {monogram}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="font-display text-[17px] leading-snug font-bold [overflow-wrap:anywhere] text-ink">{name}</p>
                  <p className="mt-0.5 text-[13.5px] leading-snug text-ink-soft">{b.tagline}</p>
                </div>
              </div>

              {/* beside a taller owner's screen, the choices share out the spare height */}
              <fieldset className="mt-4 flex min-w-0 flex-1 flex-col">
                <legend className="sr-only">Choose one</legend>
                <p aria-hidden="true" className="mb-2.5 font-mono text-[13px] font-medium tracking-[0.06em] text-champagne-ink uppercase">
                  Choose one
                </p>
                <div className="grid min-w-0 flex-1 gap-2.5">
                  {b.items.map((it, i) => {
                    const checked = item === i;
                    return (
                      <label key={it.name} className={cn("grid min-w-0", sent ? "cursor-default" : "cursor-pointer")}>
                        <input
                          type="radio"
                          name="try-website-item"
                          value={i}
                          checked={checked}
                          disabled={sent}
                          onChange={() => onItem(i)}
                          className="peer sr-only"
                        />
                        <span
                          className={cn(
                            "flex min-h-12 items-center justify-between gap-3 rounded-inner border px-3.5 py-2.5 transition-colors duration-150",
                            "peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ink",
                            checked
                              ? "border-champagne bg-champagne-wash/80 font-medium text-ink"
                              : "border-line-strong bg-raised text-ink hover:border-champagne/70 hover:bg-champagne-wash/30",
                            sent && !checked && "opacity-60",
                          )}
                        >
                          <span className="flex min-w-0 items-center gap-3">
                            <span
                              aria-hidden="true"
                              className={cn(
                                "grid size-5 shrink-0 place-items-center rounded-full border transition-colors",
                                checked ? "border-champagne bg-champagne text-ink" : "border-line-strong bg-bg",
                              )}
                            >
                              {checked ? <span className="size-2 rounded-full bg-ink" /> : null}
                            </span>
                            <span className="text-[14.5px] leading-snug">{it.name}</span>
                          </span>
                          {it.price ? <span className="shrink-0 text-[14px] font-medium text-ink tabular">{it.price}</span> : null}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </fieldset>
            </div>

            <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-3 pt-1">
              {!sent ? (
                <>
                  <div className="flex h-12 items-center justify-between gap-3 rounded-inner border border-line bg-surface/65 px-3.5 text-[13.5px]">
                    <span className="text-ink-soft">Selected</span>
                    {/* on a very narrow phone the name is shortened, never the price */}
                    <span className="flex min-w-0 font-medium text-ink tabular">
                      <span className="truncate">{selected.name}</span>
                      {selected.price ? <span className="shrink-0 whitespace-pre"> · {selected.price}</span> : null}
                    </span>
                  </div>
                  <button
                    ref={buttonRef}
                    id="try-order-from"
                    type="button"
                    onClick={handleSend}
                    className={cn(MAIN_BUTTON, "flex")}
                  >
                    <span>{b.action}</span>
                    <ArrowRight className="size-4 shrink-0" strokeWidth={2} aria-hidden="true" />
                  </button>
                </>
              ) : (
                <>
                  <div
                    ref={confirmRef}
                    id="try-order-from"
                    tabIndex={-1}
                    className="flex h-12 items-center justify-between gap-2 rounded-inner border border-champagne bg-champagne-wash pr-1 pl-3.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
                  >
                    <span className="inline-flex items-center gap-2 text-[14.5px] font-medium text-ink">
                      <span aria-hidden="true" className="grid size-6 shrink-0 place-items-center rounded-full bg-champagne text-ink">
                        <Check className="size-3.5" strokeWidth={2.5} />
                      </span>
                      {b.sentLine}
                    </span>
                    <button
                      type="button"
                      onClick={handleReset}
                      className="min-h-11 shrink-0 cursor-pointer rounded-inner px-2.5 text-[13.5px] font-medium text-ink underline decoration-champagne underline-offset-[0.3em] transition-colors hover:text-champagne-ink focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ink"
                    >
                      Try again
                    </button>
                  </div>
                  <button type="button" onClick={handleSee} className={cn(MAIN_BUTTON, "flex px-2 max-sm:text-[14.5px]", !waiting && "lg:hidden")}>
                    <span>See it on the owner&apos;s screen</span>
                    <ArrowDown className="size-4 shrink-0" strokeWidth={2} aria-hidden="true" />
                  </button>
                  {/* side by side with the owner's screen, there is nowhere to go: a line in the button's place */}
                  {!waiting ? (
                    <p className="hidden h-[58px] items-center justify-center gap-2 text-[14px] text-ink-soft lg:flex">
                      {arrived ? "Now on the owner's screen" : "On its way"}
                      <ArrowRight className="size-4 shrink-0 text-champagne-ink" strokeWidth={1.75} aria-hidden="true" />
                    </p>
                  ) : null}
                </>
              )}
            </div>
          </div>
        </div>

        <figcaption className="mt-4 text-[13.5px] text-slate">{b.words.caption}</figcaption>
      </figure>
    </article>
  );
}
