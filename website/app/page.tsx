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
import RibbonLine from "@/components/ribbon-line";
import TryIt from "@/components/try-it";
import { Reveal } from "@/components/reveal";
import { Button } from "@/components/ui/button";

const QUOTE = "Get a free quote";
// the last two words are set in gold
const HEADLINE = ["The", "digital", "tools", "your", "business", "runs", "on."];
const GOLD_FROM = 5;

const navLabel = (href: string) => nav.find((n) => n.href === href)?.label;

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
            className="pointer-events-none absolute inset-0 -z-10 [mask-image:linear-gradient(to_bottom,#000_62%,transparent_96%)]"
          >
            <div className="pointer-events-none absolute top-[62%] sm:top-[61%] lg:top-[61%] left-1/2 aspect-square w-[min(164vw,700px)] sm:w-[min(112vw,960px)] lg:w-[min(122svh,1120px)] -translate-x-1/2 -translate-y-1/2 opacity-92 sm:opacity-95 lg:opacity-100">
              <HeroRibbon />
            </div>
          </div>
          <Container className="relative flex flex-col items-center pt-16 pb-16 text-center sm:pt-24 lg:min-h-[min(calc(100svh-72px),760px)] lg:justify-center lg:pt-16">
            <div aria-hidden="true" className="hero-pool pointer-events-none absolute top-1/2 left-1/2 -z-10 h-[92%] w-[min(112%,1020px)] -translate-x-1/2 -translate-y-1/2 sm:h-[86%]" />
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
                  Call us
                </a>
              </Button>
            </div>
            <ul
              className="rise-in mt-6 flex flex-col items-center justify-center gap-y-1.5 text-[0.92rem] text-ink-soft sm:flex-row sm:flex-wrap sm:gap-x-2 sm:gap-y-1"
              style={{ ["--d" as string]: "1040ms" }}
            >
              <li className="inline-flex items-center gap-1.5">
                <Check className="size-4 shrink-0 text-champagne-ink" strokeWidth={2} aria-hidden />
                <span>Free quote</span>
              </li>
              <li className="inline-flex items-center gap-1.5">
                <span aria-hidden="true" className="hidden sm:inline">·</span>
                <Check className="size-4 shrink-0 text-champagne-ink sm:hidden" strokeWidth={2} aria-hidden />
                <span>Scope and cost agreed in writing</span>
              </li>
              <li className="inline-flex items-center gap-1.5">
                <span aria-hidden="true" className="hidden sm:inline">·</span>
                <Check className="size-4 shrink-0 text-champagne-ink sm:hidden" strokeWidth={2} aria-hidden />
                <span>Based in {company.city}</span>
              </li>
            </ul>
          </Container>
        </section>

        {/* FACTS: checkable statements, no counts */}
        <Container>
          <ul
            aria-label="About Falcro Groups"
            className="grid grid-cols-3 items-center divide-x divide-line border-y border-line py-4 text-center text-[0.8rem] leading-snug text-ink md:flex md:flex-wrap md:justify-center md:gap-x-6 md:gap-y-2 md:divide-x-0 md:py-5 md:text-[0.98rem]"
          >
            {facts.map((f, i) => (
              <li key={f} className="flex items-center justify-center gap-6 px-2 md:px-0">
                {i > 0 ? <span aria-hidden="true" className="hidden size-1.5 rounded-full bg-champagne md:block" /> : null}
                <span>{f}</span>
              </li>
            ))}
          </ul>
        </Container>

        <RibbonLine>
          <TryIt />
        </RibbonLine>

        {/* WHAT WE DO, as one story: a customer finds a bakery, trusts it, gets in touch, orders, and the owner runs it.
            Each service is a chapter at the moment it helps. */}
        <section id="services" aria-labelledby="services-h" className="scroll-mt-16 pt-24 pb-8 sm:pt-32">
          <Container>
            <SectionHead
              id="services-h"
              eyebrow={navLabel("#services")}
              title="What we do, told through one bakery."
              lead="Picture a neighbourhood bakery. A customer finds it, trusts it, gets in touch and orders, and the owner runs everything behind the counter. Each of our five services helps at one of those moments. Your business may need one of them, or all five."
            />
            <Journey />
          </Container>
        </section>

        {/* HOW WE WORK */}
        <section id="process" aria-labelledby="process-h" className="scroll-mt-16 py-16 sm:py-20">
          <Container>
            <SectionHead
              id="process-h"
              eyebrow={navLabel("#process")}
              title="How a project with us goes"
              lead="Six steps, from the first talk to support after launch. You always know what comes next."
            />
            <Process steps={steps} />
          </Container>
        </section>

        {/* PROJECTS: left out until the team says which projects to show. */}

        {/* WHY US */}
        <section id="why" aria-labelledby="why-h" className="scroll-mt-16 py-20 sm:py-24">
          <Container>
            <SectionHead id="why-h" eyebrow={navLabel("#why")} title="What you can count on" />
            <Reveal className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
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

        {/* FREE QUOTE */}
        <section id="quote" aria-labelledby="quote-h" className="scroll-mt-16 py-20 sm:py-28">
          <Container>
            <div className="grid gap-12 lg:grid-cols-12 lg:gap-8">
              <div className="lg:col-span-5 lg:self-center">
                <h2 id="quote-h" className="text-[clamp(1.9rem,3.3vw,2.6rem)] leading-[1.1] text-ink">{QUOTE}</h2>
                <p className="mt-5 max-w-[38ch] text-[1.08rem] text-ink-soft">
                  Your business has its own story. Tell us where it needs help first. We come back with the scope, features, timeline and cost in writing, before any work begins.
                </p>
                <ul className="mt-8 grid gap-2">
                  {company.phone ? (
                    <li>
                      <a className="inline-flex min-h-11 items-center gap-2.5 text-ink underline decoration-champagne underline-offset-[0.3em] hover:text-champagne-ink" href={tel}>
                        <Phone className="size-4 shrink-0" strokeWidth={1.75} aria-hidden />
                        {company.phone}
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
                <p className="mt-8 text-slate">
                  We usually reply within a working day. Based in {company.city}, working with businesses across {company.country}.
                </p>
              </div>
              <div id="quote-form" className="rounded-card border border-line bg-raised p-6 shadow-soft sm:p-10 lg:col-span-7">
                <QuoteForm />
              </div>
            </div>
          </Container>
        </section>
      </main>

      <footer className="pt-6">
        <Container>
          <div className="grid grid-cols-2 gap-8 border-t border-line py-14 sm:py-16 lg:grid-cols-12">
            <div className="col-span-2 grid content-start gap-4 lg:col-span-4">
              <Logo />
              <p className="max-w-[32ch] text-ink-soft">
                Websites, apps, design, AI and SEO for businesses in {company.city} and across {company.country}.
              </p>
            </div>
            <div className="col-span-1 lg:col-span-3">
              <h3 className="font-sans text-sm font-medium text-slate">Services</h3>
              <ul className="mt-3 grid">
                {services.map((s) => (
                  <li key={s.id}>
                    <a className="inline-flex min-h-11 items-center leading-snug text-ink-soft transition-colors hover:text-champagne-ink lg:min-h-9" href={`#svc-${s.id}`}>
                      {s.name}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
            <div className="col-span-1 lg:col-span-2">
              <h3 className="font-sans text-sm font-medium text-slate">Company</h3>
              <ul className="mt-3 grid">
                <li>
                  <a className="inline-flex min-h-11 items-center leading-snug text-ink-soft transition-colors hover:text-champagne-ink lg:min-h-9" href="#top">
                    Home
                  </a>
                </li>
                {nav.slice(1).map((n) => (
                  <li key={n.href}>
                    <a className="inline-flex min-h-11 items-center leading-snug text-ink-soft transition-colors hover:text-champagne-ink lg:min-h-9" href={n.href}>
                      {n.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
            <div className="col-span-2 lg:col-span-3">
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
        {/* the name, set huge and quiet as a deliberate watermark */}
        <div aria-hidden="true" className="pointer-events-none overflow-hidden pb-6 select-none sm:pb-8">
          <p className="mx-auto max-w-[1240px] px-3 text-center font-display text-[clamp(5.5rem,23vw,20rem)] leading-[0.88] font-medium tracking-[-0.04em] text-line-strong">
            Falcro
          </p>
        </div>
      </footer>

    </>
  );
}
