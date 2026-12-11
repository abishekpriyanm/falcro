/*
  Falcro Groups, one page, after the reference mock (2026-12-10): cream, ink and bronze gold.
  No photographs, by the client's request: the page is type, the gold ribbon, the step wave and the logo mark.
  Left out on purpose: past projects and counts (until the team names them) and WhatsApp as a contact channel.
*/
import { ArrowRight, Check, Mail, Phone, Sparkle } from "lucide-react";
import { company, facts, nav, reasons, services, steps } from "@/lib/content";
import Nav, { Logo } from "@/components/nav";
import Journey from "@/components/journey";
import Process from "@/components/process";
import QuoteForm from "@/components/quote-form";
import HeroRibbon from "@/components/hero-ribbon";
import Magnet from "@/components/magnet";
import BorderBeam from "@/components/border-beam";
import { Reveal } from "@/components/reveal";
import { Button } from "@/components/ui/button";

const QUOTE = "Get a free quote";
// the last two words are set in gold
const HEADLINE = ["The", "digital", "tools", "your", "business", "runs", "on."];
const GOLD_FROM = 5;

function Container({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <div className={`mx-auto w-full max-w-[1240px] px-5 sm:px-8 ${className}`}>{children}</div>;
}

function SectionHead({ id, eyebrow, title, lead }: { id: string; eyebrow?: string; title: string; lead?: string }) {
  return (
    <div className="mx-auto mb-12 max-w-[44rem] text-center sm:mb-14">
      {eyebrow ? <p className="eyebrow mb-3">{eyebrow}</p> : null}
      <h2 id={id} className="text-[clamp(1.9rem,3.3vw,2.6rem)] leading-[1.1] text-ink">
        {title}
      </h2>
      {lead ? <p className="mt-3 text-[1.08rem] text-ink-soft">{lead}</p> : null}
    </div>
  );
}

export default function Home() {
  const mail = `mailto:${company.email}?subject=${encodeURIComponent("Free quote request")}`;
  const tel = `tel:${company.phone.replace(/\s+/g, "")}`;

  return (
    <>
      <Nav />

      <main id="main">
        {/* HERO: the gold infinity ribbon behind centred words. It draws itself first, then the words arrive. */}
        <section id="top" aria-labelledby="hero-h" className="relative isolate overflow-hidden">
          <div aria-hidden="true" className="hero-haze pointer-events-none absolute inset-0 -z-20" />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-[62%] sm:top-[61%] lg:top-[61%] left-1/2 -z-10 aspect-square w-[min(164vw,700px)] sm:w-[min(112vw,960px)] lg:w-[min(122svh,1120px)] -translate-x-1/2 -translate-y-1/2 opacity-92 sm:opacity-95 lg:opacity-100"
          >
            <HeroRibbon />
          </div>
          <Container className="relative flex flex-col items-center pt-16 pb-16 text-center sm:pt-24 lg:min-h-[min(calc(100svh-72px),760px)] lg:justify-center lg:pt-16">
            <div aria-hidden="true" className="hero-pool pointer-events-none absolute top-1/2 left-1/2 -z-10 h-[80%] w-[min(100%,980px)] -translate-x-1/2 -translate-y-1/2" />
            <p
              className="rise-in eyebrow inline-flex items-center gap-2 rounded-full border border-line-strong bg-raised/80 px-4 py-2 backdrop-blur-sm"
              style={{ ["--d" as string]: "300ms" }}
            >
              <Sparkle className="size-3.5 fill-champagne text-champagne" strokeWidth={1.5} aria-hidden />
              Fast &amp; knowledgeable IT services
            </p>
            <h1
              id="hero-h"
              className="mt-7 text-[clamp(2.6rem,6.4vw,5.25rem)] leading-[1.04] font-bold tracking-[-0.032em] text-ink"
              aria-label="The digital tools your business runs on."
            >
              {HEADLINE.map((w, i) => (
                <span key={i} aria-hidden="true">
                  <span className={`blur-word ${i >= GOLD_FROM ? "gold-words" : ""}`} style={{ ["--i" as string]: i }}>
                    {w}
                  </span>{" "}
                  {i === 2 ? <br className="hidden sm:block" /> : null}
                </span>
              ))}
            </h1>
            <p className="rise-in mt-6 max-w-[44rem] text-[1.08rem] leading-relaxed text-ink-soft sm:text-[1.2rem]" style={{ ["--d" as string]: "820ms" }}>
              Websites, apps, business software, branding, AI automation and SEO optimization. Built fast, and built around how you actually work.
            </p>
            <div className="rise-in mt-9 flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:items-center" style={{ ["--d" as string]: "940ms" }}>
              <Magnet className="w-full sm:w-auto">
                <Button asChild size="lg" className="w-full sm:w-auto">
                  <a href="#quote">
                    {QUOTE}
                    <ArrowRight className="size-[18px] transition-transform duration-300 ease-out-quart group-hover/btn:translate-x-0.5" strokeWidth={1.75} aria-hidden />
                  </a>
                </Button>
              </Magnet>
              <Button asChild variant="secondary" size="lg" className="w-full sm:w-auto">
                <a href={tel}>
                  <Phone className="size-[18px] text-champagne-ink" strokeWidth={1.75} aria-hidden />
                  Call {company.phone}
                </a>
              </Button>
            </div>
            <p className="rise-in mt-6 flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-[0.92rem] text-ink-soft" style={{ ["--d" as string]: "1040ms" }}>
              <Check className="size-4 text-champagne-ink" strokeWidth={2} aria-hidden />
              <span>Free quote</span>
              <span aria-hidden className="hidden sm:inline">·</span>
              <span>Scope and cost agreed in writing</span>
              <span aria-hidden className="hidden sm:inline">·</span>
              <span>Based in {company.city}</span>
            </p>
          </Container>
        </section>

        {/* FACTS: checkable statements, no counts */}
        <Container className="relative z-10 bg-bg">
          <ul aria-label="About Falcro Groups" className="flex flex-col items-center gap-x-6 gap-y-2 border-y border-line py-5 text-center text-[0.98rem] text-ink sm:flex-row sm:flex-wrap sm:justify-center">
            {facts.map((f, i) => (
              <li key={f} className="flex items-center gap-6">
                {i > 0 ? <span aria-hidden className="hidden size-1.5 rounded-full bg-champagne sm:block" /> : null}
                {f}
              </li>
            ))}
          </ul>
        </Container>

        {/* WHAT WE DO, as one story: a customer finds a bakery, trusts it, gets in touch, orders, and the owner runs it.
            Each service is a chapter at the moment it helps. */}
        <section id="services" aria-labelledby="services-h" className="scroll-mt-16 pt-24 pb-8 sm:pt-32">
          <Container>
            <div className="mb-16 grid gap-6 lg:mb-20 lg:grid-cols-12 lg:gap-8">
              <h2 id="services-h" className="text-[clamp(2.1rem,4vw,3.25rem)] leading-[1.06] text-ink lg:col-span-6">
                What we do, told through one bakery.
              </h2>
              <p className="max-w-[54ch] self-end text-[1.1rem] leading-relaxed text-ink-soft lg:col-span-6">
                Picture a neighbourhood bakery. A customer finds it, trusts it, gets in touch and orders, and the owner runs
                everything behind the counter. Each of our five services helps at one of those moments. Your business may
                need one of them, or all five.
              </p>
            </div>
            <Journey />
          </Container>
        </section>

        {/* HOW WE WORK */}
        <section id="process" aria-labelledby="process-h" className="scroll-mt-16 py-16 sm:py-20">
          <Container>
            <SectionHead id="process-h" title="How a project with us goes" lead="Six steps, from the first talk to support after launch. You always know what comes next." />
            <div className="md:pt-4">
              <Process steps={steps} />
            </div>
          </Container>
        </section>

        {/* PROJECTS: left out until the team says which projects to show. */}

        {/* WHY US */}
        <section id="why" aria-labelledby="why-h" className="scroll-mt-16 py-20 sm:py-24">
          <Container>
            <SectionHead id="why-h" title="What you can count on" />
            <Reveal className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {reasons.map((r) => (
                <div key={r.title} className="group relative rounded-card border border-line bg-raised px-6 py-6 shadow-soft transition-colors duration-300 hover:border-line-strong">
                  <BorderBeam />
                  <h3 className="font-display text-[1.08rem] font-bold tracking-[-0.015em] text-ink">{r.title}</h3>
                  <p className="mt-1.5 text-[0.95rem] text-ink-soft">{r.body}</p>
                </div>
              ))}
            </Reveal>
          </Container>
        </section>

        {/* CALL TO ACTION BAND */}
        <section aria-labelledby="ready-h" className="pb-4">
          <Container>
            <Reveal className="relative overflow-hidden rounded-[22px] border border-line-strong bg-raised px-7 py-10 shadow-soft sm:px-12 sm:py-12">
              <div aria-hidden className="pointer-events-none absolute -top-24 -right-24 size-72 rounded-full bg-[radial-gradient(closest-side,rgb(230_190_120/0.35),transparent)]" />
              <div className="relative flex flex-col gap-7 lg:flex-row lg:items-center lg:justify-between">
                <div>
                  <h2 id="ready-h" className="text-[clamp(1.7rem,3vw,2.4rem)] leading-tight text-ink">
                    Your business has its own story.
                  </h2>
                  <p className="mt-2 max-w-[44ch] text-[1.05rem] text-ink-soft">Tell us where it needs help first. We reply with a plan, timeline and cost in writing.</p>
                </div>
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                  <Button asChild size="lg" className="w-full sm:w-auto">
                    <a href="#quote">
                      Get a free quote today
                      <ArrowRight className="size-[18px] transition-transform duration-300 ease-out-quart group-hover/btn:translate-x-0.5" strokeWidth={1.75} aria-hidden />
                    </a>
                  </Button>
                  <Button asChild variant="secondary" size="lg" className="w-full sm:w-auto">
                    <a href={tel}>
                      <Phone className="size-[18px] text-champagne-ink" strokeWidth={1.75} aria-hidden />
                      Call us
                    </a>
                  </Button>
                </div>
              </div>
            </Reveal>
          </Container>
        </section>

        {/* FREE QUOTE */}
        <section id="quote" aria-labelledby="quote-h" className="scroll-mt-16 py-24 sm:py-28">
          <Container>
            <div className="grid gap-12 lg:grid-cols-12 lg:gap-8">
              <div className="lg:col-span-5">
                <h2 id="quote-h" className="text-[clamp(2rem,3.6vw,3rem)] leading-[1.06] text-ink">{QUOTE}</h2>
                <p className="mt-6 max-w-[38ch] text-[1.1rem] text-ink-soft">
                  Tell us what you need. We come back with the scope, features, timeline and cost in writing, before any work begins.
                </p>
                <ul className="mt-10 grid gap-2">
                  {company.phone ? (
                    <li>
                      <a className="inline-flex min-h-11 items-center gap-2.5 text-ink underline decoration-champagne underline-offset-[0.3em] hover:text-champagne-ink" href={tel}>
                        <Phone className="size-4" strokeWidth={1.75} aria-hidden />
                        Call {company.phone}
                      </a>
                    </li>
                  ) : null}
                  <li>
                    <a className="inline-flex min-h-11 items-center gap-2.5 [overflow-wrap:anywhere] text-ink underline decoration-champagne underline-offset-[0.3em] hover:text-champagne-ink" href={mail}>
                      <Mail className="size-4 shrink-0" strokeWidth={1.75} aria-hidden />
                      {company.email}
                    </a>
                  </li>
                </ul>
                <p className="mt-10 text-slate">
                  We usually reply within a working day. Based in {company.city}, working with businesses across {company.country}.
                </p>
              </div>
              <div className="rounded-[20px] border border-line bg-raised p-6 shadow-soft sm:p-10 lg:col-span-7">
                <QuoteForm />
              </div>
            </div>
          </Container>
        </section>
      </main>

      <footer className="border-t border-line pt-6">
        <Container>
          <div className="grid gap-10 py-16 sm:grid-cols-2 lg:grid-cols-12">
            <div className="grid content-start gap-4 lg:col-span-4">
              <Logo />
              <p className="max-w-[32ch] text-ink-soft">
                Websites, apps, design, AI and SEO for businesses in {company.city} and across {company.country}.
              </p>
            </div>
            <div className="lg:col-span-3 lg:col-start-5">
              <h3 className="font-sans text-sm font-medium text-slate">Services</h3>
              <ul className="mt-3 grid">
                {services.map((s) => (
                  <li key={s.id}>
                    <a className="inline-flex min-h-11 items-center text-ink-soft transition-colors hover:text-champagne-ink lg:min-h-9" href={`#svc-${s.id}`}>
                      {s.name}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
            <div className="lg:col-span-2">
              <h3 className="font-sans text-sm font-medium text-slate">Company</h3>
              <ul className="mt-3 grid">
                <li>
                  <a className="inline-flex min-h-11 items-center text-ink-soft transition-colors hover:text-champagne-ink lg:min-h-9" href="#top">
                    Home
                  </a>
                </li>
                {nav.slice(1).map((n) => (
                  <li key={n.href}>
                    <a className="inline-flex min-h-11 items-center text-ink-soft transition-colors hover:text-champagne-ink lg:min-h-9" href={n.href}>
                      {n.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
            <div className="lg:col-span-3">
              <h3 className="font-sans text-sm font-medium text-slate">Contact</h3>
              <ul className="mt-3 grid">
                {company.phone ? (
                  <li>
                    <a className="inline-flex min-h-11 items-center whitespace-nowrap text-ink-soft transition-colors hover:text-champagne-ink lg:min-h-9" href={tel}>
                      {company.phone}
                    </a>
                  </li>
                ) : null}
                <li>
                  <a className="inline-flex min-h-11 items-center [overflow-wrap:anywhere] text-ink-soft transition-colors hover:text-champagne-ink lg:min-h-9" href={mail}>
                    {company.email}
                  </a>
                </li>
                <li className="pt-1 text-ink-soft">
                  {company.city}, {company.country}
                </li>
              </ul>
            </div>
          </div>

          <div className="flex flex-col gap-2 border-t border-line py-8 text-sm text-slate sm:flex-row sm:justify-between">
            <span>
              &copy; {company.founded} {company.name}. Registered MSME, Udyam {company.udyam}.
            </span>
          </div>
        </Container>
        {/* the name, set huge and quiet, cut by the page's bottom edge */}
        <div aria-hidden="true" className="pointer-events-none overflow-hidden select-none">
          <p className="mx-auto -mb-[0.24em] max-w-[1240px] px-3 text-center font-display text-[clamp(6rem,24.5vw,21rem)] leading-[0.8] font-medium tracking-[-0.04em] text-[#ede3d0]">
            Falcro
          </p>
        </div>
      </footer>

    </>
  );
}
