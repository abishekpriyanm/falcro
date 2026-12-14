"use client";

import { useRef, useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { motion } from "motion/react";
import { ArrowLeft, ArrowRight, ArrowUpRight, Globe, Layers, LayoutDashboard, Smartphone, X, type LucideIcon } from "lucide-react";
import type { Product, Project } from "@/lib/content";
import { useStill } from "@/lib/use-still";
import { cn } from "@/lib/utils";
import Spotlight from "./spotlight";

const kinds: Record<Product["kind"], { icon: LucideIcon; one: string; many: string }> = {
  website: { icon: Globe, one: "Website", many: "websites" },
  app: { icon: Smartphone, one: "Mobile app", many: "mobile apps" },
  software: { icon: LayoutDashboard, one: "Business software", many: "business systems" },
};

/* Our work: one card for each customer, with layered hover depth and a spotlight sheen.
   Opening a card launches an interactive showcase stage where visitors switch cleanly between every built product. */
export default function Work({ projects }: { projects: Project[] }) {
  return (
    <ul className="grid gap-6 md:grid-cols-3 lg:gap-7">
      {projects.map((p) => (
        <li key={p.customer} className="min-w-0">
          <ProjectCard project={p} />
        </li>
      ))}
    </ul>
  );
}

function ProjectCard({ project: p }: { project: Project }) {
  const panel = useRef<HTMLDivElement>(null);
  const [activeIdx, setActiveIdx] = useState(0);
  const [viewAll, setViewAll] = useState(false);
  const still = useStill();
  const activeItem = p.products[activeIdx] ?? p.products[0];
  const hasMultiple = p.products.length > 1;

  const step = (dir: -1 | 1) => {
    setActiveIdx((i) => (i + dir + p.products.length) % p.products.length);
  };

  return (
    <Dialog.Root
      onOpenChange={(open) => {
        if (open) {
          setActiveIdx(0);
          setViewAll(false);
        }
      }}
    >
      {/* the button's ::after covers the card, so the whole card opens it; inner surfaces carry the motion */}
      <Spotlight className="h-full rounded-card">
        <article className="group relative flex h-full flex-col overflow-hidden rounded-card border border-line-strong bg-raised shadow-soft transition-[box-shadow,border-color] duration-300 ease-out-quart hover:border-champagne/70 hover:shadow-lift has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-3 has-[:focus-visible]:outline-ink">
          <Preview project={p} />
          <div className="relative z-10 flex flex-1 flex-col p-5 lg:p-6">
            <h3 className="text-[1.4rem] leading-tight tracking-[-0.02em] text-ink">
              <Dialog.Trigger className="cursor-pointer text-left outline-none after:absolute after:inset-0">{p.customer}</Dialog.Trigger>
            </h3>
            <p className="mt-2 text-[1rem] text-ink-soft">{p.about}</p>
            <BuiltList products={p.products} />
            <span aria-hidden="true" className="mt-auto inline-flex items-center gap-1.5 pt-5 font-medium text-champagne-ink">
              See what we built
              <ArrowRight className="size-4 transition-transform duration-300 ease-out-quart group-hover:translate-x-1" strokeWidth={1.75} />
            </span>
          </div>
        </article>
      </Spotlight>

      <Dialog.Portal>
        {/* data-lenis-prevent: the wheel scrolls this window, not the page behind it */}
        <Dialog.Overlay data-lenis-prevent className="fixed inset-0 z-60 bg-ink/50 backdrop-blur-[2px] data-[state=closed]:animate-[fade-out_160ms_ease-in] data-[state=open]:animate-[fade-in_200ms_ease-out]" />
        <Dialog.Content
          ref={panel}
          data-lenis-prevent
          // focus the window itself: Radix would ring the close button at once
          onOpenAutoFocus={(e) => {
            e.preventDefault();
            panel.current?.focus();
          }}
          onKeyDown={(e) => {
            if (!hasMultiple || viewAll) return;
            if (e.key === "ArrowRight") {
              e.preventDefault();
              step(1);
            } else if (e.key === "ArrowLeft") {
              e.preventDefault();
              step(-1);
            }
          }}
          className="fixed inset-x-2 top-2 bottom-2 z-60 mx-auto flex max-w-[66rem] flex-col overflow-hidden rounded-card border border-line-strong bg-bg shadow-lift outline-none data-[state=closed]:animate-[fade-out_140ms_ease-in] data-[state=open]:animate-[fade-in_220ms_var(--ease-out-quart)] sm:inset-x-6 sm:top-6 sm:bottom-6"
        >
          <div className="flex items-start justify-between gap-4 border-b border-line-strong bg-raised/70 px-5 py-4 sm:px-8">
            <div className="min-w-0">
              <Dialog.Title className="font-display text-[1.5rem] leading-tight font-bold tracking-[-0.025em] text-ink sm:text-[1.9rem]">{p.customer}</Dialog.Title>
              <Dialog.Description className="mt-1 max-w-[64ch] text-ink-soft">{p.about}</Dialog.Description>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              {hasMultiple ? (
                <button
                  type="button"
                  onClick={() => setViewAll((v) => !v)}
                  className="hidden min-h-11 cursor-pointer items-center gap-1.5 rounded-full border border-line-strong bg-raised px-4 text-[0.875rem] font-medium text-ink transition-colors hover:border-champagne hover:bg-champagne-wash sm:inline-flex"
                >
                  <Layers className="size-4 text-champagne-ink" strokeWidth={1.75} aria-hidden />
                  {viewAll ? "Interactive view" : `All ${p.products.length}`}
                </button>
              ) : null}
              <Dialog.Close aria-label="Close" className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-full border border-line-strong bg-raised text-ink transition-colors hover:border-ink/40 hover:bg-surface">
                <X className="size-5" strokeWidth={1.75} aria-hidden />
              </Dialog.Close>
            </div>
          </div>

          {hasMultiple && !viewAll ? (
            <div className="flex items-center justify-between gap-4 border-b border-line bg-surface/60 px-5 py-2.5 sm:px-8">
              <div role="tablist" aria-label="Deliverables" className="flex flex-1 items-center gap-1.5 overflow-x-auto py-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                {p.products.map((prod, idx) => {
                  const selected = idx === activeIdx;
                  const TabIcon = kinds[prod.kind].icon;
                  return (
                    <button
                      key={prod.name}
                      role="tab"
                      aria-selected={selected}
                      type="button"
                      onClick={() => setActiveIdx(idx)}
                      className={cn(
                        "relative inline-flex shrink-0 cursor-pointer items-center gap-2 rounded-full px-3.5 py-2 text-[0.875rem] transition-colors",
                        selected ? "font-medium text-ink" : "text-ink-soft hover:text-ink",
                      )}
                    >
                      {selected && !still ? (
                        <motion.span
                          layoutId={`work-tab-${p.customer}`}
                          aria-hidden="true"
                          transition={{ type: "spring", stiffness: 420, damping: 34 }}
                          className="absolute inset-0 rounded-full border border-champagne bg-raised shadow-[0_1px_2px_rgb(60_40_10/0.06)]"
                        />
                      ) : selected ? (
                        <span
                          aria-hidden="true"
                          className="absolute inset-0 rounded-full border border-champagne bg-raised shadow-[0_1px_2px_rgb(60_40_10/0.06)]"
                        />
                      ) : null}
                      <TabIcon className={cn("relative z-10 size-3.5", selected ? "text-champagne-ink" : "text-slate")} strokeWidth={1.75} aria-hidden />
                      <span className="relative z-10 whitespace-nowrap">{prod.name}</span>
                    </button>
                  );
                })}
              </div>
              <span className="hidden shrink-0 font-mono text-[0.82rem] text-slate tabular sm:inline">
                {String(activeIdx + 1).padStart(2, "0")} / {String(p.products.length).padStart(2, "0")}
              </span>
            </div>
          ) : null}

          <div className="flex-1 overflow-y-auto overscroll-contain px-5 py-6 sm:px-8 sm:py-8">
            {viewAll ? (
              <ul className="divide-y divide-line-strong">
                {p.products.map((item) => (
                  <ProductRow key={item.name} item={item} />
                ))}
              </ul>
            ) : (
              <div className="grid gap-6 md:grid-cols-12 md:items-center lg:gap-10">
                <div className="md:col-span-7">
                  <div key={activeItem.name} className={still ? "" : "animate-[card-swap_200ms_var(--ease-out-quart)]"}>
                    <DeviceShowcase item={activeItem} />
                  </div>
                </div>
                <div className="flex flex-col md:col-span-5">
                  <span className="inline-flex w-fit items-center gap-2 rounded-full bg-champagne-wash px-3 py-1 text-[0.82rem] font-medium text-champagne-ink">
                    {(() => {
                      const Icon = kinds[activeItem.kind].icon;
                      return <Icon className="size-3.5" strokeWidth={1.9} aria-hidden />;
                    })()}
                    {kinds[activeItem.kind].one}
                  </span>
                  <h4 className="mt-3 font-display text-[1.45rem] leading-snug font-bold tracking-[-0.02em] text-ink">{activeItem.name}</h4>
                  <p className="mt-2.5 text-[1.02rem] leading-relaxed text-ink-soft">{activeItem.body}</p>
                  {activeItem.sample ? <p className="mt-3 text-[0.9rem] text-slate">Shown with sample data.</p> : null}

                  <div className="mt-5 flex flex-wrap items-center gap-3">
                    {activeItem.link ? (
                      <a
                        href={activeItem.link}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-champagne px-5 text-[0.95rem] font-medium text-ink shadow-[inset_0_1px_0_rgb(255_255_255/0.28)] transition-colors hover:bg-champagne-hover"
                      >
                        Visit the website
                        <ArrowUpRight className="size-4 shrink-0" strokeWidth={1.75} aria-hidden />
                      </a>
                    ) : null}
                    {hasMultiple ? (
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => step(-1)}
                          aria-label="Previous deliverable"
                          className="grid size-11 cursor-pointer place-items-center rounded-full border border-line-strong bg-raised text-ink transition-colors hover:border-champagne hover:bg-champagne-wash"
                        >
                          <ArrowLeft className="size-4" strokeWidth={1.75} aria-hidden />
                        </button>
                        <button
                          type="button"
                          onClick={() => step(1)}
                          aria-label="Next deliverable"
                          className="grid size-11 cursor-pointer place-items-center rounded-full border border-line-strong bg-raised text-ink transition-colors hover:border-champagne hover:bg-champagne-wash"
                        >
                          <ArrowRight className="size-4" strokeWidth={1.75} aria-hidden />
                        </button>
                      </div>
                    ) : null}
                  </div>
                </div>
              </div>
            )}

            {p.result ? (
              <p className="mt-8 max-w-[58ch] border-t border-line-strong pt-6 text-ink">
                <span className="block font-medium">The result</span>
                <span className="text-ink-soft">{p.result}</span>
              </p>
            ) : null}
            {p.quote ? (
              <figure className="mt-6 border-t border-line-strong pt-6">
                <blockquote className="max-w-[46ch] text-[1.08rem] text-ink">“{p.quote.text}”</blockquote>
                <figcaption className="mt-2 text-[0.95rem] text-slate">
                  {p.quote.name}, {p.quote.role}
                </figcaption>
              </figure>
            ) : null}
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

function DeviceShowcase({ item }: { item: Product }) {
  if (item.kind === "app") {
    return (
      <div className="relative flex justify-center overflow-hidden rounded-card border border-line-strong bg-champagne-wash/75 py-8">
        <div className="overflow-hidden rounded-[1.85rem] border-[6px] border-ink bg-ink shadow-lift">
          <img src={item.image} alt={item.alt} width={780} height={1688} className="h-auto w-[14.5rem] sm:w-[15.5rem]" />
        </div>
      </div>
    );
  }
  return (
    <div className="overflow-hidden rounded-card border border-line-strong bg-raised shadow-soft">
      <div className="flex items-center gap-1.5 border-b border-line bg-surface/80 px-3.5 py-2.5" aria-hidden="true">
        <span className="size-2.5 rounded-full bg-line-strong" />
        <span className="size-2.5 rounded-full bg-line-strong" />
        <span className="size-2.5 rounded-full bg-line-strong" />
      </div>
      <img src={item.image} alt={item.alt} width={1600} height={1000} className="block h-auto w-full" />
    </div>
  );
}

/* The first website, with a phone standing over its corner when an app was built too.
   Hovering separates the phone layer forward from the desktop shot for crisp parallax depth. */
function Preview({ project: p }: { project: Project }) {
  const main = p.products.find((i) => i.kind !== "app") ?? p.products[0];
  const app = p.products.find((i) => i.kind === "app" && i !== main);
  return (
    <div className="relative aspect-[16/10] overflow-hidden border-b border-line-strong bg-champagne-wash">
      <img
        src={main.image}
        alt={main.alt}
        width={1600}
        height={1000}
        loading="lazy"
        className="size-full object-cover object-top transition-transform duration-500 ease-out-quart group-hover:scale-[1.03]"
      />
      {app ? (
        <img
          src={app.image}
          alt=""
          width={780}
          height={1688}
          loading="lazy"
          className="absolute top-[22%] right-[6%] h-auto w-[25%] rounded-t-[0.9rem] border-x-[3px] border-t-[3px] border-ink shadow-lift transition-transform duration-500 ease-out-quart group-hover:-translate-y-2 group-hover:translate-x-0.5"
        />
      ) : null}
    </div>
  );
}

/* What was built, counted by kind: "2 websites", "2 mobile apps". */
function BuiltList({ products }: { products: Product[] }) {
  return (
    <ul className="mt-4 flex flex-wrap gap-2">
      {(Object.keys(kinds) as Product["kind"][]).map((kind) => {
        const n = products.filter((i) => i.kind === kind).length;
        if (!n) return null;
        const { icon: Icon, one, many } = kinds[kind];
        return (
          <li key={kind} className="inline-flex items-center gap-1.5 rounded-full border border-line-strong px-3 py-1 text-[0.875rem] text-ink">
            <Icon className="size-4 text-champagne-ink" strokeWidth={1.75} aria-hidden />
            {n > 1 ? `${n} ${many}` : one}
          </li>
        );
      })}
    </ul>
  );
}

function ProductRow({ item }: { item: Product }) {
  const Icon = kinds[item.kind].icon;
  return (
    <li className="grid gap-x-8 gap-y-4 py-6 sm:py-8 md:grid-cols-12 md:items-center">
      <div className="overflow-hidden rounded-inner border border-line-strong bg-champagne-wash md:col-span-7">
        {item.kind === "app" ? (
          <div className="flex justify-center py-6">
            <img src={item.image} alt={item.alt} width={780} height={1688} loading="lazy" className="h-auto w-[52%] max-w-[15rem] rounded-[1.6rem] border-[6px] border-ink" />
          </div>
        ) : (
          <img src={item.image} alt={item.alt} width={1600} height={1000} loading="lazy" className="h-auto w-full" />
        )}
      </div>
      <div className="md:col-span-5">
        <h4 className="flex items-center gap-2.5 font-display text-[1.15rem] leading-snug font-bold tracking-[-0.015em] text-ink">
          <Icon className="size-5 shrink-0 text-champagne-ink" strokeWidth={1.75} aria-hidden />
          {item.name}
        </h4>
        <p className="mt-2 text-ink-soft">{item.body}</p>
        {item.sample ? <p className="mt-2 text-[0.95rem] text-slate">Shown with sample data.</p> : null}
        {item.link ? (
          <a
            href={item.link}
            target="_blank"
            rel="noreferrer"
            className="mt-2 inline-flex min-h-11 items-center gap-1.5 font-medium text-ink underline decoration-champagne underline-offset-[0.3em] transition-colors hover:text-champagne-ink"
          >
            Visit the website
            <ArrowUpRight className="size-4 shrink-0" strokeWidth={1.75} aria-hidden />
          </a>
        ) : null}
      </div>
    </li>
  );
}
