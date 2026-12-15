"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  ArrowRight,
  ArrowUpRight,
  ChevronDown,
  AppWindow,
  MapPinned,
  Menu,
  Phone,
  Sparkles,
  SwatchBook,
  TabletSmartphone,
  X,
  type LucideIcon,
} from "lucide-react";
import { company, nav, services } from "@/lib/content";
import { cn } from "@/lib/utils";
import { scrollToId } from "@/lib/scroll";
import { Button } from "./ui/button";
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from "./ui/sheet";
import { EASE, PILL } from "@/lib/motion";

const serviceIcons: Record<string, LucideIcon> = {
  websites: AppWindow,
  apps: TabletSmartphone,
  design: SwatchBook,
  ai: Sparkles,
  seo: MapPinned,
};

// `home` marks the menu's own logo, the one the bird flies to: while it is away only the ring is there (globals.css).
export function Logo({ className, as = "a", home = false }: { className?: string; as?: "a" | "span"; home?: boolean }) {
  const mark = (
    <>
      {home ? (
        <span data-home-mark aria-hidden="true" className="relative block h-[38px] w-[44px]">
          <img src="/intro/ring-small.webp" alt="" width={44} height={38} className="home-ring absolute inset-0 size-full" />
          <img src="/falcro-mark.png" alt="" width={44} height={38} className="home-mark absolute inset-0 size-full" />
          <span className="shine absolute inset-0">
            <i />
          </span>
        </span>
      ) : (
        <img src="/falcro-mark.png" alt="" width={44} height={38} className="h-[38px] w-auto" aria-hidden="true" />
      )}
      <span aria-hidden="true" className="grid leading-none">
        <span className="font-display text-[1.32rem] font-normal tracking-[0.06em] text-ink">FALCRO</span>
        <span className="mt-[3px] pl-[0.2em] font-display text-[0.6rem] font-medium tracking-[0.42em] text-champagne-ink">GROUPS</span>
      </span>
    </>
  );
  const cls = cn("flex items-center gap-2.5 py-1.5", className);
  if (as === "span") {
    return (
      <span className={cls}>
        <span className="sr-only">Falcro Groups</span>
        {mark}
      </span>
    );
  }
  return (
    <a href="#top" aria-label="Falcro Groups, home" className={cls}>
      {mark}
    </a>
  );
}

export default function Nav() {
  const [hovered, setHovered] = useState<string | null>(null);
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [panelOpen, setPanelOpen] = useState(false);
  const [here, setHere] = useState(""); // the section being read, if it is in the menu

  const reduce = useReducedMotion();
  const panelId = useId();
  const servicesItemRef = useRef<HTMLLIElement>(null);
  const servicesBtnRef = useRef<HTMLButtonElement>(null);
  const menuBtnRef = useRef<HTMLButtonElement>(null);
  const firstLinkRef = useRef<HTMLAnchorElement>(null);
  const focusFirstOnOpenRef = useRef(false);
  const openTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearTimers = useCallback(() => {
    if (openTimerRef.current) {
      clearTimeout(openTimerRef.current);
      openTimerRef.current = null;
    }
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  }, []);

  const closeImmediate = useCallback(() => {
    clearTimers();
    focusFirstOnOpenRef.current = false;
    setPanelOpen(false);
  }, [clearTimers]);

  const scheduleOpen = useCallback(
    (e: React.PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      clearTimers();
      if (!panelOpen) {
        openTimerRef.current = setTimeout(() => {
          setPanelOpen(true);
        }, 120);
      }
    },
    [clearTimers, panelOpen],
  );

  const scheduleClose = useCallback(
    (e: React.PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      clearTimers();
      closeTimerRef.current = setTimeout(() => {
        setPanelOpen(false);
      }, 180);
    },
    [clearTimers],
  );

  // Phone menu links: close the sheet, then scroll once its scroll lock has lifted.
  const go = (e: React.MouseEvent, target: string) => {
    e.preventDefault();
    setMenuOpen(false);
    setTimeout(() => scrollToId(target), 220);
  };

  useEffect(() => {
    // Page order. The last two are not in the menu, but reading them must end the mark on the one before.
    const ids = [...nav.map((n) => n.href), "#faq", "#quote"];
    const on = () => {
      setScrolled(window.scrollY > 12);
      const line = window.innerHeight * 0.4;
      setHere(ids.filter((id) => (document.querySelector(id)?.getBoundingClientRect().top ?? Infinity) <= line).pop() ?? "");
    };
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  useEffect(() => clearTimers, [clearTimers]);

  useEffect(() => {
    if (panelOpen && focusFirstOnOpenRef.current) {
      focusFirstOnOpenRef.current = false;
      firstLinkRef.current?.focus();
    }
  }, [panelOpen]);

  useEffect(() => {
    if (!panelOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        closeImmediate();
        servicesBtnRef.current?.focus();
      }
    };
    const onResize = () => {
      if (!window.matchMedia("(min-width: 1024px)").matches) {
        closeImmediate();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    window.addEventListener("resize", onResize);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("resize", onResize);
    };
  }, [panelOpen, closeImmediate]);

  // 5 items in 2 columns: an odd last item spans both columns; no row border sits over an empty cell
  const odd = services.length % 2 === 1;
  const lastRowStart = odd ? services.length - 1 : services.length - 2;

  return (
    <>
      <AnimatePresence>
        {panelOpen && (
          <motion.div
            aria-hidden="true"
            onClick={closeImmediate}
            initial={{ opacity: 0 }}
            animate={{
              opacity: 1,
              transition: reduce ? { duration: 0.01 } : { duration: 0.22, ease: EASE },
            }}
            exit={{
              opacity: 0,
              transition: reduce ? { duration: 0.01 } : { duration: 0.14, ease: EASE },
            }}
            className="fixed inset-0 top-[72px] z-30 hidden bg-ink/[0.04] lg:block"
          />
        )}
      </AnimatePresence>

      <header
        className={cn(
          "sticky top-0 z-40 transition-[background-color,box-shadow,backdrop-filter] duration-300 ease-out-quart",
          panelOpen
            ? "bg-bg shadow-[0_1px_0_var(--color-line)]"
            : scrolled
              ? "bg-bg/84 shadow-[0_1px_0_var(--color-line)] backdrop-blur-md"
              : "bg-transparent",
        )}
      >
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-4 focus:z-50 focus:rounded-full focus:bg-ink focus:px-4 focus:py-2 focus:text-bg"
        >
          Skip to content
        </a>
        <div className="mx-auto flex h-[72px] max-w-[1240px] items-center justify-between gap-6 px-5 sm:px-8">
          <Logo home />

          <nav aria-label="Main" className="hidden lg:block" onMouseLeave={() => setHovered(null)}>
            <ul className="flex items-center gap-1">
              {nav.map((n) => {
                if (n.href === "#services") {
                  return (
                    <li
                      key={n.href}
                      ref={servicesItemRef}
                      onPointerEnter={scheduleOpen}
                      onPointerLeave={scheduleClose}
                      onBlur={(e) => {
                        if (panelOpen && !e.currentTarget.contains(e.relatedTarget as Node | null)) {
                          closeImmediate();
                        }
                      }}
                    >
                      <button
                        ref={servicesBtnRef}
                        type="button"
                        aria-expanded={panelOpen}
                        aria-controls={panelId}
                        aria-current={here === n.href ? "true" : undefined}
                        onClick={() => {
                          clearTimers();
                          focusFirstOnOpenRef.current = false;
                          setPanelOpen((v) => !v);
                        }}
                        onKeyDown={(e) => {
                          if (e.key === "ArrowDown") {
                            e.preventDefault();
                            clearTimers();
                            if (panelOpen) {
                              firstLinkRef.current?.focus();
                            } else {
                              focusFirstOnOpenRef.current = true;
                              setPanelOpen(true);
                            }
                          }
                        }}
                        onMouseEnter={() => setHovered(n.href)}
                        onFocus={() => setHovered(n.href)}
                        className={cn(
                          "relative flex items-center gap-1 px-2 py-2 text-[0.94rem] whitespace-nowrap transition hover:text-ink xl:px-3.5",
                          panelOpen || here === n.href ? "text-ink" : "text-ink-soft",
                        )}
                      >
                        {n.label}
                        <ChevronDown
                          className={cn(
                            "size-3.5 transition-transform ease-out-quart",
                            panelOpen && "rotate-180",
                          )}
                          strokeWidth={1.75}
                          aria-hidden="true"
                        />
                        {(hovered ?? here) === n.href && (
                          <motion.span
                            layoutId="nav-underline"
                            className="absolute inset-x-2 bottom-1 h-px bg-champagne xl:inset-x-3.5"
                            transition={reduce ? { duration: 0.01 } : PILL}
                          />
                        )}
                      </button>

                      <AnimatePresence>
                        {panelOpen && (
                          <motion.div
                            id={panelId}
                            initial={reduce ? { opacity: 0 } : { opacity: 0, y: -6 }}
                            animate={{
                              opacity: 1,
                              y: 0,
                              transition: reduce ? { duration: 0.01 } : { duration: 0.22, ease: EASE },
                            }}
                            exit={
                              reduce
                                ? { opacity: 0, transition: { duration: 0.01 } }
                                : { opacity: 0, y: -6, transition: { duration: 0.14, ease: EASE } }
                            }
                            className="absolute inset-x-0 top-[72px] z-50 before:absolute before:inset-x-0 before:-top-5 before:h-5 before:content-['']"
                          >
                            <div className="mx-auto max-w-[1240px] px-5 pt-2 sm:px-8">
                              <div className="rounded-card border border-line bg-raised p-3 shadow-lift">
                                <div className="grid grid-cols-12 gap-3">
                                  <ul className="col-span-8 grid grid-cols-2 content-start gap-x-2">
                                    {services.map((s, index) => {
                                      const Icon = serviceIcons[s.id] ?? AppWindow;
                                      return (
                                        <li
                                          key={s.id}
                                          className={cn(
                                            "py-0.5",
                                            odd && index === services.length - 1 && "col-span-2",
                                            index < lastRowStart && "border-b border-line",
                                          )}
                                        >
                                          <a
                                            ref={index === 0 ? firstLinkRef : undefined}
                                            href={`#svc-${s.id}`}
                                            onClick={(e) => {
                                              e.preventDefault();
                                              closeImmediate();
                                              scrollToId(`svc-${s.id}`);
                                            }}
                                            className="group/row flex min-h-[64px] items-center gap-3.5 rounded-inner px-3 py-3 transition hover:bg-surface"
                                          >
                                            <span className="grid size-9 shrink-0 place-items-center rounded-full border border-line-strong bg-bg">
                                              <Icon className="size-[18px] text-ink" strokeWidth={1.5} aria-hidden="true" />
                                            </span>
                                            <span className="min-w-0 flex-1">
                                              <span className="block text-[0.95rem] font-medium leading-snug text-ink transition group-hover/row:text-champagne-ink">
                                                {s.name}
                                              </span>
                                              <span className="mt-0.5 block text-sm leading-snug text-slate">
                                                {s.headline}
                                              </span>
                                            </span>
                                            <ArrowUpRight
                                              className="size-3.5 shrink-0 text-champagne-ink opacity-0 transition-[opacity,transform] ease-out-quart group-hover/row:translate-x-0.5 group-hover/row:-translate-y-0.5 group-hover/row:opacity-100 group-focus-visible/row:opacity-100"
                                              strokeWidth={1.75}
                                              aria-hidden="true"
                                            />
                                          </a>
                                        </li>
                                      );
                                    })}
                                  </ul>

                                  <div className="col-span-4 flex flex-col justify-between rounded-inner bg-surface p-6">
                                    <div>
                                      <p className="font-display text-[1.35rem] font-bold leading-tight tracking-[-0.02em] text-ink">
                                        Not sure which you need?
                                      </p>
                                      <p className="mt-2.5 text-sm leading-relaxed text-ink-soft">
                                        Tell us about your business. We reply with a plan, timeline and cost in writing.
                                      </p>
                                    </div>
                                    <div className="mt-6 flex flex-col items-start gap-3">
                                      <Button asChild size="sm" className="h-11 px-5">
                                        <a
                                          href="#quote"
                                          onClick={(e) => {
                                            e.preventDefault();
                                            closeImmediate();
                                            scrollToId("quote");
                                          }}
                                        >
                                          Get a free quote
                                          <ArrowRight className="size-4 transition-transform duration-300 ease-out-quart group-hover/btn:translate-x-0.5" strokeWidth={1.75} aria-hidden />
                                        </a>
                                      </Button>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </li>
                  );
                }

                return (
                  <li key={n.href}>
                    <a
                      href={n.href}
                      aria-current={here === n.href ? "true" : undefined}
                      onMouseEnter={() => setHovered(n.href)}
                      onFocus={() => setHovered(n.href)}
                      onBlur={() => setHovered(null)}
                      className={cn("relative block px-2 py-2 text-[0.94rem] whitespace-nowrap transition hover:text-ink xl:px-3.5", here === n.href ? "text-ink" : "text-ink-soft")}
                    >
                      {n.label}
                      {(hovered ?? here) === n.href && (
                        <motion.span
                          layoutId="nav-underline"
                          className="absolute inset-x-2 bottom-1 h-px bg-champagne xl:inset-x-3.5"
                          transition={reduce ? { duration: 0.01 } : PILL}
                        />
                      )}
                    </a>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="hidden items-center gap-2.5 sm:ml-auto md:flex lg:ml-0">
            <Button asChild variant="secondary" size="sm" className="hidden h-11 px-4 lg:inline-flex xl:px-5">
              <a href={`tel:${company.phone.replace(/\s+/g, "")}`}>
                <Phone className="size-4" strokeWidth={1.75} aria-hidden />
                Call us
              </a>
            </Button>
            <Button asChild size="sm" className="h-11 px-5">
              <a href="#quote">
                Get a free quote
                <ArrowRight className="size-4 transition-transform duration-300 ease-out-quart group-hover/btn:translate-x-0.5" strokeWidth={1.75} aria-hidden />
              </a>
            </Button>
          </div>

          <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
            <SheetTrigger ref={menuBtnRef} asChild>
              <Button variant="secondary" size="icon" className="lg:hidden" aria-label="Open menu">
                <Menu className="size-[18px]" strokeWidth={1.75} />
              </Button>
            </SheetTrigger>
            <SheetContent
              // Radix gives focus back to the button without preventScroll, and the browser then moves the page
              onCloseAutoFocus={(e) => {
                e.preventDefault();
                menuBtnRef.current?.focus({ preventScroll: true });
              }}
            >
              <div className="flex h-[72px] items-center justify-between px-5">
                <SheetTitle>
                  <Logo as="span" />
                </SheetTitle>
                <SheetClose asChild>
                  <Button variant="secondary" size="icon" aria-label="Close menu">
                    <X className="size-[18px]" strokeWidth={1.75} />
                  </Button>
                </SheetClose>
              </div>
              <SheetDescription className="sr-only">Site sections and contact</SheetDescription>
              <nav aria-label="Phone menu" className="flex flex-1 flex-col overflow-y-auto px-5 pt-6 pb-8">
                <ul className="border-t border-line">
                  {nav.map((n, i) => (
                    <motion.li
                      key={n.href}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.06 + i * 0.05, duration: 0.5, ease: EASE }}
                      className="border-b border-line"
                    >
                      <a
                        href={n.href}
                        onClick={(e) => go(e, n.href.slice(1))}
                        aria-current={here === n.href ? "true" : undefined}
                        className="flex items-center justify-between py-5 font-display text-[1.5rem] font-semibold tracking-[-0.02em] text-ink"
                      >
                        <span className={here === n.href ? "underline decoration-champagne decoration-2 underline-offset-[0.3em]" : ""}>{n.label}</span>
                        <ArrowRight className="size-5 text-champagne-ink" strokeWidth={1.5} aria-hidden />
                      </a>
                    </motion.li>
                  ))}
                </ul>
                <ul className="mt-6 grid text-[0.95rem] text-ink-soft">
                  {services.map((s) => (
                    <li key={s.id}>
                      <a href={`#svc-${s.id}`} onClick={(e) => go(e, `svc-${s.id}`)} className="flex min-h-11 items-center">
                        {s.name}
                      </a>
                    </li>
                  ))}
                </ul>
                <div className="mt-auto grid gap-3 pt-10">
                  <Button asChild variant="secondary" size="lg" className="w-full">
                    <a href={`tel:${company.phone.replace(/\s+/g, "")}`}>
                      <Phone className="size-4" strokeWidth={1.75} aria-hidden />
                      Call us
                    </a>
                  </Button>
                  <Button asChild size="lg" className="w-full">
                    <a href="#quote" onClick={(e) => go(e, "quote")}>
                      Get a free quote
                      <ArrowRight className="size-4" strokeWidth={1.75} aria-hidden />
                    </a>
                  </Button>
                </div>
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </header>
    </>
  );
}
