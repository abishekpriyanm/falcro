"use client";

import { useEffect, useRef, useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { motion } from "motion/react";
import { ArrowLeft, ArrowRight, ArrowUpRight, Globe, Layers, LayoutDashboard, Smartphone, X, type LucideIcon } from "lucide-react";
import type { Product, Project } from "@/lib/content";
import { projectConveyorCard, smootherstep, subscribeBeltPose, type MobiusPose } from "@/lib/ribbon";
import { scrollToY } from "@/lib/scroll";
import { useStill } from "@/lib/use-still";
import { cn } from "@/lib/utils";
import Spotlight from "./spotlight";

const kinds: Record<Product["kind"], { icon: LucideIcon; one: string; many: string }> = {
  website: { icon: Globe, one: "Website", many: "websites" },
  app: { icon: Smartphone, one: "Mobile app", many: "mobile apps" },
  software: { icon: LayoutDashboard, one: "Business software", many: "business systems" },
};

const GLIDE_START = 0.1;
const GLIDE_END = 0.9;

/* Our work: desktop/tablet mounts every project directly INSIDE the broad flat width of the stationary
   Möbius conveyor belt (exact tangent/perspective lock via subscribeBeltPose, zero React re-renders per frame).
   Scrolling moves only the brushed-bronze belt surface and projects along the loop path u — the Möbius frame stays still.
   Clicking a side card glides the conveyor to center it; clicking the active card opens its full Radix modal.
   Mobile uses a native horizontal snap carousel; reduced motion uses a clean static grid. */
export default function Work({ projects }: { projects: Project[] }) {
  const still = useStill();
  const [isDesktop, setIsDesktop] = useState<boolean | null>(null);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 768px)");
    const sync = () => setIsDesktop(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  if (still || isDesktop === false) {
    return <WorkMobile projects={projects} staticGrid={still} />;
  }

  return <WorkConveyorBelt projects={projects} />;
}

function WorkMobile({ projects, staticGrid }: { projects: Project[]; staticGrid: boolean }) {
  const scrollerRef = useRef<HTMLUListElement>(null);
  const [active, setActive] = useState(0);

  useEffect(() => {
    if (staticGrid) return;
    const el = scrollerRef.current;
    if (!el) return;
    const onScroll = () => {
      const center = el.scrollLeft + el.clientWidth * 0.5;
      let best = 0;
      let bestDist = Infinity;
      Array.from(el.children).forEach((child, idx) => {
        const node = child as HTMLElement;
        const c = node.offsetLeft + node.offsetWidth * 0.5;
        const d = Math.abs(c - center);
        if (d < bestDist) {
          bestDist = d;
          best = idx;
        }
      });
      setActive(best);
    };
    el.addEventListener("scroll", onScroll, { passive: true });
    return () => el.removeEventListener("scroll", onScroll);
  }, [staticGrid]);

  const jump = (idx: number) => {
    const el = scrollerRef.current;
    const node = el?.children[idx] as HTMLElement | undefined;
    if (!el || !node) return;
    el.scrollTo({
      left: node.offsetLeft - (el.clientWidth - node.offsetWidth) * 0.5,
      behavior: staticGrid ? "instant" : "smooth",
    });
  };

  return (
    <section id="work" data-belt-count={projects.length} aria-labelledby="work-h" className="relative z-[20] bg-bg py-16 sm:py-24">
      <div className="mx-auto w-full max-w-[1240px] px-5 sm:px-8">
        <div className="mb-8 flex items-end justify-between gap-4">
          <h2 id="work-h" className="text-[clamp(2rem,4vw,3.25rem)] leading-[1.06] tracking-[-0.03em] text-ink">
            Our work
          </h2>
          {!staticGrid && projects.length > 1 ? (
            <span className="font-mono text-[0.84rem] text-slate tabular">
              {String(active + 1).padStart(2, "0")} / {String(projects.length).padStart(2, "0")}
            </span>
          ) : null}
        </div>
      </div>

      {staticGrid ? (
        <div className="mx-auto w-full max-w-[1240px] px-5 sm:px-8">
          <ul className="grid gap-6 md:grid-cols-3 lg:gap-7">
            {projects.map((p) => (
              <li key={p.customer} className="min-w-0">
                <ProjectCard project={p} />
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <>
          <ul
            ref={scrollerRef}
            className="flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {projects.map((p) => (
              <li key={p.customer} className="w-[86vw] max-w-[400px] shrink-0 snap-center">
                <ProjectCard project={p} />
              </li>
            ))}
          </ul>
          {projects.length > 1 ? (
            <div className="mt-4 flex justify-center gap-2">
              {projects.map((p, idx) => (
                <button
                  key={p.customer}
                  type="button"
                  onClick={() => jump(idx)}
                  aria-label={`Show ${p.customer}`}
                  aria-pressed={idx === active}
                  className={cn(
                    "h-2 cursor-pointer rounded-full transition-[width,background-color] duration-250 ease-out-quart",
                    idx === active ? "w-7 bg-champagne" : "w-2 bg-line-strong hover:bg-champagne/60",
                  )}
                />
              ))}
            </div>
          ) : null}
        </>
      )}
    </section>
  );
}

function WorkConveyorBelt({ projects }: { projects: Project[] }) {
  const sectionRef = useRef<HTMLElement>(null);
  const arenaRef = useRef<HTMLDivElement>(null);
  const slotRefs = useRef<(HTMLLIElement | null)[]>([]);
  const phoneRefs = useRef<(HTMLImageElement | null)[]>([]);
  const [activeIdx, setActiveIdx] = useState(0);
  const activeIdxRef = useRef(0);
  const count = projects.length;
  const maxIdx = Math.max(0, count - 1);

  useEffect(() => {
    let lastW = 0;
    let lastH = 0;
    let arenaLeft = 0;
    let arenaTop = 0;
    const measureArena = () => {
      const arena = arenaRef.current;
      if (!arena) return;
      const r = arena.getBoundingClientRect();
      arenaLeft = r.left;
      arenaTop = r.top;
    };
    const ro = new ResizeObserver(measureArena);
    if (arenaRef.current) ro.observe(arenaRef.current);
    measureArena();
    window.addEventListener("resize", measureArena, { passive: true });

    const applyPose = (pose: MobiusPose) => {
      const arena = arenaRef.current;
      if (!arena || !pose.isDesktop) return;
      // Only touch layout-triggering width/height when viewport actually resizes (eliminates scroll frame drops!)
      const sizeChanged = pose.cardWidthPx !== lastW || pose.cardHeightPx !== lastH;
      if (sizeChanged) {
        lastW = pose.cardWidthPx;
        lastH = pose.cardHeightPx;
        measureArena();
      }
      // Refresh cached rect once per frame only while arena is still scrolling into pinned position
      if (pose.morph < 0.999 || pose.exit > 0.001) {
        const r = arena.getBoundingClientRect();
        arenaLeft = r.left;
        arenaTop = r.top;
      }

      const appear = smootherstep(0.62, 0.96, pose.morph);
      const exitFade = 1 - smootherstep(0.0, 0.36, pose.exit);

      const rounded = Math.max(0, Math.min(maxIdx, Math.round(pose.beltPos)));
      if (rounded !== activeIdxRef.current) {
        activeIdxRef.current = rounded;
        setActiveIdx(rounded);
      }

      for (let i = 0; i < count; i++) {
        const el = slotRefs.current[i];
        if (!el) continue;

        const slot = projectConveyorCard(i, pose);
        const localX = slot.x - arenaLeft;
        const localY = slot.y - arenaTop;

        const s = slot.relScale * (0.91 + 0.09 * slot.frontFocus) * (0.92 + 0.08 * appear) * (1 - pose.exit * 0.06);
        const opacity = (0.62 + 0.38 * slot.frontFocus) * slot.visFade * appear * exitFade;

        if (sizeChanged) {
          el.style.width = `${lastW}px`;
          el.style.height = `${lastH}px`;
        }
        el.style.transform = `translate3d(${localX.toFixed(1)}px, ${localY.toFixed(1)}px, 0) translate(-50%, -50%) perspective(1400px) rotateY(${slot.rotYDeg.toFixed(2)}deg) scale(${s.toFixed(4)})`;
        el.style.opacity = opacity.toFixed(3);
        const nextZ = String(15 + Math.round(slot.frontFocus * 20));
        if (el.style.zIndex !== nextZ) el.style.zIndex = nextZ;
        const nextPe = opacity > 0.2 ? "auto" : "none";
        if (el.style.pointerEvents !== nextPe) el.style.pointerEvents = nextPe;

        const phoneEl = phoneRefs.current[i];
        if (phoneEl) {
          const phoneShift = Math.max(-16, Math.min(16, slot.deltaU * 14));
          phoneEl.style.transform = `translate3d(${phoneShift.toFixed(1)}px, 0, 0)`;
        }
      }
    };

    const unsub = subscribeBeltPose(applyPose);
    return () => {
      unsub();
      ro.disconnect();
      window.removeEventListener("resize", measureArena);
    };
  }, [count, maxIdx]);

  const jumpToProject = (idx: number) => {
    const section = sectionRef.current;
    if (!section || maxIdx === 0) return;
    const clamped = Math.max(0, Math.min(maxIdx, idx));
    const sectionTop = window.scrollY + section.getBoundingClientRect().top;
    const travel = Math.max(1, section.offsetHeight - window.innerHeight);
    const p = GLIDE_START + (clamped / maxIdx) * (GLIDE_END - GLIDE_START);
    scrollToY(sectionTop + travel * p);
  };

  return (
    <section
      ref={sectionRef}
      id="work"
      data-belt-count={count}
      aria-labelledby="work-h"
      className="relative z-[10] scroll-mt-[-88px]"
      style={{ height: `calc(100svh + ${count * 62}svh)` }}
    >
      <div className="sticky top-0 flex h-[100svh] flex-col justify-between overflow-x-clip pt-[84px] pb-6 sm:pb-8">
        {/* Top bar aligned with page container */}
        <div className="relative z-40 mx-auto flex w-full max-w-[1240px] items-end justify-between gap-6 px-5 sm:px-8">
          <h2 id="work-h" className="text-[clamp(2rem,3.8vw,3.1rem)] leading-[1.05] tracking-[-0.03em] text-ink">
            Our work
          </h2>

          {count > 1 ? (
            <div className="flex items-center gap-4">
              <span className="font-mono text-[0.86rem] font-medium text-ink tabular" aria-live="polite">
                {String(activeIdx + 1).padStart(2, "0")} <span className="text-slate">/</span> {String(count).padStart(2, "0")}
              </span>

              <div className="hidden items-center gap-2 sm:flex" role="group" aria-label="Move conveyor to project">
                {projects.map((p, idx) => {
                  const selected = idx === activeIdx;
                  return (
                    <button
                      key={p.customer}
                      type="button"
                      onClick={() => jumpToProject(idx)}
                      aria-label={`Move to ${p.customer}`}
                      aria-pressed={selected}
                      className={cn(
                        "h-2 cursor-pointer rounded-full transition-[width,background-color,transform] duration-250 ease-out-quart active:scale-95",
                        selected ? "w-8 bg-champagne" : "w-2 bg-line-strong hover:bg-champagne/70",
                      )}
                    />
                  );
                })}
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => jumpToProject(activeIdx - 1)}
                  disabled={activeIdx === 0}
                  aria-label="Previous project"
                  className="grid size-10 cursor-pointer place-items-center rounded-full border border-line-strong bg-raised/90 text-ink shadow-soft backdrop-blur-sm transition-[transform,background-color,border-color,opacity] duration-150 ease-out-quart hover:border-champagne hover:bg-champagne-wash active:scale-[0.96] disabled:cursor-default disabled:opacity-40 disabled:hover:border-line-strong disabled:hover:bg-raised/90"
                >
                  <ArrowLeft className="size-4" strokeWidth={1.75} aria-hidden />
                </button>
                <button
                  type="button"
                  onClick={() => jumpToProject(activeIdx + 1)}
                  disabled={activeIdx === maxIdx}
                  aria-label="Next project"
                  className="grid size-10 cursor-pointer place-items-center rounded-full border border-line-strong bg-raised/90 text-ink shadow-soft backdrop-blur-sm transition-[transform,background-color,border-color,opacity] duration-150 ease-out-quart hover:border-champagne hover:bg-champagne-wash active:scale-[0.96] disabled:cursor-default disabled:opacity-40 disabled:hover:border-line-strong disabled:hover:bg-raised/90"
                >
                  <ArrowRight className="size-4" strokeWidth={1.75} aria-hidden />
                </button>
              </div>
            </div>
          ) : null}
        </div>

        {/* Conveyor Arena — cards ride inside the broad flat brushed-bronze width along loop path u */}
        <div ref={arenaRef} className="relative flex-1">
          <ul className="relative h-full w-full">
            {projects.map((p, idx) => {
              const isFront = idx === activeIdx;
              return (
                <li
                  key={p.customer}
                  ref={(el) => {
                    slotRefs.current[idx] = el;
                  }}
                  className="absolute top-0 left-0 opacity-0 will-change-transform"
                >
                  <ProjectCard
                    project={p}
                    conveyor
                    isFront={isFront}
                    onFocusBelt={() => jumpToProject(idx)}
                    phoneImgRef={(el) => {
                      phoneRefs.current[idx] = el;
                    }}
                  />
                </li>
              );
            })}
          </ul>
        </div>

        {/* Minimal typographic project track with crisp gold hairline indicator (zero bulky pill box) */}
        <div className="relative z-40 mx-auto hidden w-full max-w-[1240px] items-center justify-center gap-8 px-5 sm:px-8 md:flex">
          {projects.map((p, idx) => {
            const isActive = idx === activeIdx;
            const isPast = idx < activeIdx;
            return (
              <button
                key={p.customer}
                type="button"
                onClick={() => jumpToProject(idx)}
                className={cn(
                  "relative cursor-pointer py-2 text-[0.88rem] transition-colors duration-150 ease-out-quart active:scale-[0.97]",
                  isActive ? "font-medium text-ink" : isPast ? "text-champagne-ink hover:text-ink" : "text-slate hover:text-ink",
                )}
              >
                {p.customer}
                <span
                  aria-hidden="true"
                  className={cn(
                    "absolute inset-x-0 bottom-0 h-[1.5px] origin-center rounded-full bg-champagne transition-transform duration-200 ease-out-quart",
                    isActive ? "scale-x-100" : "scale-x-0",
                  )}
                />
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function ProjectCard({
  project: p,
  conveyor = false,
  isFront = true,
  onFocusBelt,
  phoneImgRef,
}: {
  project: Project;
  conveyor?: boolean;
  isFront?: boolean;
  onFocusBelt?: () => void;
  phoneImgRef?: (el: HTMLImageElement | null) => void;
}) {
  const panel = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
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
      open={open}
      onOpenChange={(next) => {
        if (next && conveyor && !isFront && onFocusBelt) {
          onFocusBelt();
          return;
        }
        setOpen(next);
        if (next) {
          setActiveIdx(0);
          setViewAll(false);
        }
      }}
    >
      {/* Side cards glide smoothly into center on click; the front active card opens the full deliverable modal */}
      <Spotlight className="h-full rounded-card">
        <article
          className={cn(
            "group relative flex h-full flex-col overflow-hidden rounded-card border bg-raised transition-[box-shadow,border-color] duration-300 ease-out-quart has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-3 has-[:focus-visible]:outline-ink",
            conveyor && isFront
              ? "border-[#d8a254]/90 shadow-[0_22px_48px_-14px_rgb(48_24_4/0.46),0_4px_10px_rgb(48_24_4/0.22),inset_0_1px_0_rgb(255_244_214/0.85)] hover:border-[#e4b66c]"
              : conveyor
                ? "border-line-strong/90 shadow-[0_12px_28px_-12px_rgb(48_24_4/0.28)] hover:border-champagne/75"
                : "border-line-strong shadow-soft hover:border-champagne/80 hover:shadow-lift",
          )}
        >
          <Preview project={p} conveyor={conveyor} phoneImgRef={phoneImgRef} />
          <div className={cn("relative z-10 flex flex-col", conveyor ? "shrink-0 px-4 py-3 sm:px-5 sm:py-3.5" : "flex-1 p-5")}>
            <div className="min-w-0">
              <h3 className={cn("leading-tight tracking-[-0.02em] text-ink", conveyor ? "text-[1.18rem] lg:text-[1.28rem]" : "text-[1.4rem]")}>
                <Dialog.Trigger
                  onFocus={conveyor && !isFront ? onFocusBelt : undefined}
                  className="cursor-pointer text-left outline-none after:absolute after:inset-0"
                >
                  {p.customer}
                </Dialog.Trigger>
              </h3>
              <p className={cn("mt-0.5 text-ink-soft", conveyor ? "line-clamp-2 text-[0.84rem] leading-[1.35]" : "mt-1.5 text-[1rem]")}>{p.about}</p>
            </div>
            <div className={cn("flex items-center justify-between gap-2", conveyor ? "pt-2.5" : "mt-auto flex-wrap pt-4")}>
              <BuiltList products={p.products} compact={conveyor} />
              <span
                aria-hidden="true"
                className={cn(
                  "inline-flex shrink-0 items-center gap-1 font-medium text-champagne-ink",
                  conveyor ? "text-[0.84rem]" : "text-[0.94rem]",
                )}
              >
                {conveyor ? (isFront ? "Explore" : "View") : "See what we built"}
                <ArrowRight className="size-3.5 transition-transform duration-300 ease-out-quart group-hover:translate-x-1" strokeWidth={1.75} />
              </span>
            </div>
          </div>
        </article>
      </Spotlight>

      <Dialog.Portal>
        <Dialog.Overlay data-lenis-prevent className="fixed inset-0 z-60 bg-ink/50 backdrop-blur-[2px] data-[state=closed]:animate-[fade-out_160ms_ease-in] data-[state=open]:animate-[fade-in_200ms_ease-out]" />
        <Dialog.Content
          ref={panel}
          data-lenis-prevent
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

function Preview({
  project: p,
  conveyor,
  phoneImgRef,
}: {
  project: Project;
  conveyor: boolean;
  phoneImgRef?: (el: HTMLImageElement | null) => void;
}) {
  const main = p.products.find((i) => i.kind !== "app") ?? p.products[0];
  const app = p.products.find((i) => i.kind === "app" && i !== main);
  return (
    <div
      className={cn(
        "relative overflow-hidden border-b border-line-strong bg-champagne-wash",
        conveyor ? "min-h-0 flex-1 w-full" : "aspect-[16/10]",
      )}
    >
      <img
        src={main.image}
        alt={main.alt}
        width={1600}
        height={1000}
        loading="lazy"
        className="size-full object-cover object-top transition-transform duration-500 ease-out-quart group-hover:scale-[1.03]"
      />
      {app ? (
        <div className="absolute top-[16%] right-[5%] w-[24%]">
          <img
            ref={phoneImgRef}
            src={app.image}
            alt=""
            width={780}
            height={1688}
            loading="lazy"
            className="block h-auto w-full rounded-t-[0.85rem] border-x-[3px] border-t-[3px] border-ink shadow-lift will-change-transform"
          />
        </div>
      ) : null}
    </div>
  );
}

function BuiltList({ products, compact = false }: { products: Product[]; compact?: boolean }) {
  return (
    <ul className="flex flex-wrap gap-1.5">
      {(Object.keys(kinds) as Product["kind"][]).map((kind) => {
        const n = products.filter((i) => i.kind === kind).length;
        if (!n) return null;
        const { icon: Icon, one, many } = kinds[kind];
        return (
          <li
            key={kind}
            title={n > 1 ? `${n} ${many}` : one}
            className={cn(
              "inline-flex items-center gap-1 rounded-full border border-line-strong text-ink",
              compact ? "px-2 py-0.5 text-[0.74rem]" : "px-3 py-1 text-[0.85rem]",
            )}
          >
            <Icon className="size-3 text-champagne-ink" strokeWidth={1.75} aria-hidden />
            {compact ? (
              <>
                <span className="tabular">{n}</span>
                <span className="sr-only">{n > 1 ? ` ${many}` : ` ${one}`}</span>
              </>
            ) : n > 1 ? (
              `${n} ${many}`
            ) : (
              one
            )}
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
