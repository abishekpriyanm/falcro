"use client";

import { useEffect, useReducer, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import { services } from "@/lib/content";
import { businesses, businessOf, counterOf, demoReducer, initialDemo, NAME_MAX, rowsOf, shownName } from "@/lib/demo";
import { scrollToId } from "@/lib/scroll";
import { SERVICE_EVENT } from "./quote-form";
import { RibbonMark } from "./ribbon-line";
import Found from "./try-it/found";
import OrderDot from "./try-it/order-dot";
import Owner from "./try-it/owner";
import Website from "./try-it/website";

const STOPS = ["try-order-from", "try-order-to"];

/* "Try it with your business": the visitor's name runs through three examples, and one order crosses from the
   customer's side to the owner's. Rules and content: lib/demo.ts. Nothing typed here is stored or sent. */
export default function TryIt() {
  const [state, act] = useReducer(demoReducer, initialDemo);
  const [ownerSeen, setOwnerSeen] = useState(false);
  const stages = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const b = businessOf(state);
  const name = shownName(state);

  useEffect(() => {
    const el = document.getElementById("try-owner");
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setOwnerSeen(e.isIntersecting), { threshold: 0.5 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // the order lands once the owner's screen is in view: at once on desktop, on arrival on a phone
  const travelling = state.phase === "sent" && ownerSeen;
  useEffect(() => {
    if (travelling && reduce) act({ type: "arrive" });
  }, [travelling, reduce]);

  const chooseService = (id: string) => {
    window.dispatchEvent(new CustomEvent(SERVICE_EVENT, { detail: id }));
    history.replaceState(null, "", `?service=${id}#quote`);
    scrollToId("quote");
  };

  return (
    <section id="try" aria-labelledby="try-h" className="relative scroll-mt-16 pt-24 pb-16 sm:pt-32">
      <RibbonMark line="a" className="top-0 left-1/2" />
      <div className="mx-auto w-full max-w-[1240px] px-5 sm:px-8">
        <div className="relative">
          <RibbonMark line="a" className="-top-4 -left-2.5 sm:-left-4" />
          <div className="mx-auto max-w-[44rem] text-center">
            <h2 id="try-h" className="text-[clamp(1.9rem,3.3vw,2.6rem)] leading-[1.1] text-ink">
              See it with your own business.
            </h2>
            <p className="mt-3 text-[1.08rem] text-ink-soft">Type your business name and choose what you do. The examples below change to match.</p>
          </div>

          <div className="mx-auto mt-10 grid max-w-[44rem] gap-5">
            <div className="grid gap-2">
              <label htmlFor="try-name" className="text-sm font-medium text-ink">
                Your business name
              </label>
              <input
                id="try-name"
                type="text"
                autoComplete="organization"
                maxLength={NAME_MAX}
                placeholder={b.exampleName}
                value={state.typed}
                onChange={(e) => act({ type: "name", value: e.target.value })}
                className="h-14 w-full rounded-inner border border-line-strong bg-raised px-4 text-[1.05rem] text-ink outline-none transition-[border-color,box-shadow] duration-200 hover:border-slate/60 focus:border-ink focus:shadow-[0_0_0_3px_rgb(184_149_94/0.25)]"
              />
            </div>
            <fieldset>
              <legend className="text-sm font-medium text-ink">What you do</legend>
              <div className="mt-2 flex flex-wrap gap-2">
                {businesses.map((x) => (
                  <label key={x.id} className="cursor-pointer">
                    <input type="radio" name="try-type" value={x.id} checked={x.id === b.id} onChange={() => act({ type: "business", id: x.id })} className="peer sr-only" />
                    <span className="inline-flex min-h-11 items-center rounded-full border border-line-strong bg-raised px-5 text-[0.95rem] text-ink transition-colors duration-200 peer-checked:border-champagne peer-checked:bg-champagne peer-checked:font-medium peer-focus-visible:outline-2 peer-focus-visible:outline-offset-3 peer-focus-visible:outline-ink hover:border-ink/40">
                      {x.label}
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>
          </div>

          <div ref={stages} className="relative mt-14">
            <Found b={b} name={name} />
            <RibbonMark line="a" className="-left-2.5 sm:-left-4" />
            <div className="relative mt-20 grid gap-20 lg:grid-cols-2 lg:gap-24">
              <RibbonMark line="a" className="top-0 -left-2.5 sm:-left-4 lg:left-1/2" />
              <RibbonMark line="a" className="bottom-0 -left-2.5 sm:-left-4 lg:left-1/2" />
              <Website b={b} name={name} item={state.item} sent={state.phase !== "idle"} onItem={(index) => act({ type: "item", index })} onSend={() => act({ type: "send" })} onReset={() => act({ type: "reset" })} />
              <Owner b={b} name={name} rows={rowsOf(state)} count={counterOf(state)} arrived={state.phase === "arrived"} question={state.question} onAsk={(index) => act({ type: "ask", index })} />
            </div>
            {travelling && !reduce ? <OrderDot within={stages} stops={STOPS} onLanded={() => act({ type: "arrive" })} /> : null}
          </div>

          <p role="status" className="sr-only">
            {state.phase === "sent" ? `${b.sentLine} It is on its way to the owner's screen.` : null}
            {state.phase === "arrived" ? `${b.ownerTitle}: your ${b.items[state.item].name} is at the top. ${b.counter.label}: ${counterOf(state)}.` : null}
          </p>

          <div className="relative mt-20 rounded-card border border-line bg-raised p-6 text-center shadow-soft sm:p-10">
            <RibbonMark line="a" className="top-0 -left-2.5 sm:-left-4 lg:left-1/2" />
            <h3 className="text-[1.5rem] leading-tight [overflow-wrap:anywhere] text-ink">What should we help {name} with first?</h3>
            <div className="mt-6 flex flex-wrap justify-center gap-2.5">
              {[...services.map((s) => ({ id: s.id, name: s.name })), { id: "not-sure", name: "Not sure yet" }].map((s) => (
                <button key={s.id} type="button" onClick={() => chooseService(s.id)} className="min-h-11 rounded-full border border-line-strong bg-bg px-5 text-[0.95rem] text-ink transition-colors duration-200 hover:border-champagne hover:bg-champagne-wash">
                  {s.name}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
