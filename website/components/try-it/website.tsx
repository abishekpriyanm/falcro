"use client";

import { useEffect, useRef } from "react";
import { ArrowDown, ArrowRight, Check, Lock, RotateCcw } from "lucide-react";
import { initials, type Business } from "@/lib/demo";
import { scrollToId } from "@/lib/scroll";
import { cn } from "@/lib/utils";

/*
  Stage 2 ("Win the customer"): a small interactive website for the chosen business.
  #try-order-from stays on the main button before sending and on the confirmation box after sending,
  so the travelling order dot always starts from the right place.
*/
export default function Website({
  b,
  name,
  item,
  sent,
  onItem,
  onSend,
  onReset,
}: {
  b: Business;
  name: string;
  item: number;
  sent: boolean;
  onItem: (i: number) => void;
  onSend: () => void;
  onReset: () => void;
}) {
  const monogram = initials(name) || "S";
  const buttonRef = useRef<HTMLButtonElement>(null);
  const confirmRef = useRef<HTMLDivElement>(null);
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
    pendingFocus.current = "confirm";
    onSend();
  };

  const handleReset = () => {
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
        They open your website and order in one tap.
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

          <div className="flex min-w-0 flex-1 flex-col justify-between gap-4 p-4 sm:p-5">
            <div className="min-w-0">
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

              <fieldset className="mt-4 min-w-0">
                <legend className="sr-only">Choose one</legend>
                <p aria-hidden="true" className="mb-2.5 font-mono text-[13px] font-medium tracking-[0.06em] text-champagne-ink uppercase">
                  Choose one
                </p>
                <div className="grid min-w-0 gap-2.5">
                  {b.items.map((it, i) => {
                    const checked = item === i;
                    return (
                      <label key={it.name} className={cn("block min-w-0", sent ? "cursor-default" : "cursor-pointer")}>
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

            <div className="min-w-0 pt-1">
              <div className="mb-3 flex items-center justify-between gap-3 rounded-inner border border-line bg-surface/65 px-3.5 py-2 text-[13.5px]">
                <span className="text-ink-soft">Selected</span>
                <span className="truncate font-medium text-ink tabular">
                  {selected.name}
                  {selected.price ? ` · ${selected.price}` : ""}
                </span>
              </div>

              {!sent ? (
                <button
                  ref={buttonRef}
                  id="try-order-from"
                  type="button"
                  onClick={handleSend}
                  className="inline-flex min-h-[58px] w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-champagne px-5 py-3 text-[15px] font-medium text-ink shadow-[inset_0_1px_0_rgb(255_255_255/0.28),0_10px_24px_-14px_rgb(138_95_36/0.65)] transition-[background-color,box-shadow,transform] duration-200 hover:bg-champagne-hover active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-ink"
                >
                  <span>{b.action}</span>
                  <ArrowRight className="size-4 shrink-0" strokeWidth={2} aria-hidden="true" />
                </button>
              ) : (
                <div
                  ref={confirmRef}
                  id="try-order-from"
                  tabIndex={-1}
                  className="flex min-h-[58px] flex-wrap items-center justify-between gap-2.5 rounded-inner border border-champagne bg-champagne-wash px-4 py-1.5 outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
                >
                  <span className="inline-flex items-center gap-2 text-[14.5px] font-medium text-ink">
                    <span
                      aria-hidden="true"
                      className="grid size-6 shrink-0 place-items-center rounded-full bg-champagne text-ink"
                    >
                      <Check className="size-3.5" strokeWidth={2.5} />
                    </span>
                    {b.sentLine}
                  </span>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => scrollToId("try-owner")}
                      className="inline-flex min-h-11 cursor-pointer items-center justify-center gap-1.5 rounded-full bg-champagne px-4 py-2 text-center text-[13.5px] leading-snug font-medium text-ink transition-colors hover:bg-champagne-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink lg:hidden"
                    >
                      See it on the owner&apos;s screen
                      <ArrowDown className="size-3.5 shrink-0" strokeWidth={2} aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={handleReset}
                      className="inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-full border border-line-strong bg-raised px-3.5 text-[13.5px] font-medium text-ink transition-colors hover:border-ink/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
                    >
                      <RotateCcw className="size-3.5 shrink-0 text-champagne-ink" strokeWidth={2} aria-hidden="true" />
                      Try again
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        <figcaption className="mt-4 text-[13.5px] text-slate">Example website. No real order is placed.</figcaption>
      </figure>
    </article>
  );
}
