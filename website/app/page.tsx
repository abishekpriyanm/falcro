/*
  Falcro Groups, one page, after the reference mock (2026-12-10): cream, ink and bronze gold.
  No photographs, by the client's request: the page is type, the gold ribbon, the step wave and the logo mark. The work
  section is the exception: it shows screens of what was built.
  Left out on purpose: WhatsApp as a contact channel, and any claim the team has not confirmed. The work section appears
  once lib/content.ts holds a real project.
*/
import { ArrowDown, ArrowRight, Mail, Phone } from "lucide-react";
import { company, facts, hero, nav, nextSteps, projects, services, steps } from "@/lib/content";
import Nav, { Logo } from "@/components/nav";
import Process from "@/components/process";
import QuoteForm from "@/components/quote-form";
import HeroRibbon from "@/components/hero-ribbon";
import HeroStage from "@/components/hero-stage";
import Magnet from "@/components/magnet";
import Services from "@/components/services";
import Work from "@/components/work";
import WhyFalcro from "@/components/why-falcro";
import Faq from "@/components/faq";
import RibbonLine from "@/components/ribbon-line";
import Spotlight from "@/components/spotlight";
import TryIt from "@/components/try-it";
import { Button } from "@/components/ui/button";

const QUOTE = "Get a free quote";
const WORDS_BEFORE = hero.headline.map((_, i) => hero.headline.slice(0, i).join(" ").split(" ").filter(Boolean).length);

function Container({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <div className={`mx-auto w-full max-w-[1240px] px-5 sm:px-8 ${className}`}>{children}</div>;
}

function SectionHead({ id, title, lead, centred = false }: { id: string; title: string; lead?: string; centred?: boolean }) {
  return (
    <div className={`mb-10 sm:mb-14 ${centred ? "mx-auto max-w-[44rem] text-center" : ""}`}>
      <h2 id={id} className="text-[clamp(2rem,4vw,3.25rem)] leading-[1.06] tracking-[-0.03em] text-ink">
        {title}
      </h2>
      {lead ? <p className={`mt-4 text-[1.08rem] text-ink-soft ${centred ? "text-balance" : "max-w-[58ch]"}`}>{lead}</p> : null}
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
        {/* HERO: the gold infinity ribbon behind centred words, with scroll-linked depth */}
        <HeroStage
          ribbon={
            <div className="pointer-events-none absolute top-[53%] sm:top-[73%] lg:top-[61%] left-1/2 aspect-square w-[226vw] sm:w-[150vw] lg:w-[min(142svh,1290px)] -translate-x-1/2 -translate-y-1/2 opacity-92 sm:opacity-95 lg:opacity-100">
              <HeroRibbon />
            </div>
          }
        >
          <Container className="relative flex flex-col items-center pt-14 pb-14 text-center sm:pt-20 sm:pb-16 lg:min-h-[min(calc(100svh-144px),720px)] lg:justify-center lg:pt-12">
            <div aria-hidden="true" className="hero-pool pointer-events-none absolute top-1/2 left-1/2 -z-10 h-[86%] w-[min(104%,920px)] -translate-x-1/2 -translate-y-1/2 sm:h-[82%]" />
            <h1
              id="hero-h"
              className="text-[clamp(2.05rem,min(5.6vw,6.8svh),4.25rem)] leading-[1.04] font-bold tracking-[-0.032em] text-ink"
              aria-label={hero.headline.join(" ")}
            >
              {hero.headline.map((line, l) => (
                <span key={line} aria-hidden="true" className={`block ${l === hero.headline.length - 1 ? "gold-words" : ""}`}>
                  {line.split(" ").map((w, i) => (
                    <span key={w}>
                      <span className="blur-word" style={{ ["--i" as string]: WORDS_BEFORE[l] + i }}>
                        {w}
                      </span>{" "}
                    </span>
                  ))}
                </span>
              ))}
            </h1>
            <p className="rise-in mt-5 max-w-[38rem] text-[1.05rem] leading-relaxed text-ink-soft sm:text-[1.18rem]" style={{ ["--d" as string]: "200ms" }}>
              {hero.text}
            </p>
            <div className="rise-in mt-8 flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:items-center" style={{ ["--d" as string]: "260ms" }}>
              <Magnet className="w-full sm:w-auto">
                <Button asChild size="lg" className="w-full sm:w-auto">
                  <a href="#quote">
                    {QUOTE}
                    <ArrowRight className="size-[18px] transition-transform duration-300 ease-out-quart group-hover/btn:translate-x-0.5" strokeWidth={1.75} aria-hidden />
                  </a>
                </Button>
              </Magnet>
              <Button asChild variant="secondary" size="lg" className="w-full sm:w-auto">
                <a href={projects.length ? "#work" : "#try"}>
                  {projects.length ? "Explore our work" : "Explore a live example"}
                  <ArrowDown className="size-[18px] text-champagne-ink" strokeWidth={1.75} aria-hidden />
                </a>
              </Button>
            </div>
          </Container>
        </HeroStage>

        {/* FACTS: checkable statements, no counts */}
        <Container>
          <ul
            aria-label="About Falcro Groups"
            className="grid grid-cols-2 gap-x-4 gap-y-2 border-y border-line-strong py-4 text-center text-[0.95rem] leading-snug text-ink lg:flex lg:justify-center lg:gap-x-6 lg:py-5"
          >
            {facts.map((f, i) => (
              <li key={f} className="flex items-center justify-center gap-6">
                {i > 0 ? <span aria-hidden="true" className="hidden size-1.5 rounded-full bg-champagne lg:block" /> : null}
                <span>{f}</span>
              </li>
            ))}
          </ul>
        </Container>

        <RibbonLine>
          <TryIt />
        </RibbonLine>

        {/* OUR WORK: only real ones, from lib/content.ts. Its own band, so real work never reads as part of the sample above */}
        {projects.length ? (
          <section id="work" aria-labelledby="work-h" className="mt-4 bg-surface py-20 sm:mt-12 sm:py-24">
            <Container>
              <SectionHead id="work-h" title="Our work" />
              <Work projects={projects} />
            </Container>
          </section>
        ) : null}

        {/* WHAT WE BUILD */}
        <section id="services" aria-labelledby="services-h" className={`pb-20 sm:pb-28 ${projects.length ? "pt-20 sm:pt-28" : "pt-12 sm:pt-16"}`}>
          <Container>
            <SectionHead id="services-h" title="What we build" />
            <Services />
          </Container>
        </section>

        {/* WHY FALCRO: the name and the mark say it first */}
        <section id="why" aria-labelledby="why-h" className="py-20 sm:py-28">
          <Container>
            <WhyFalcro />
          </Container>
        </section>

        {/* HOW WE WORK */}
        <section id="process" aria-labelledby="process-h" className="pt-4 pb-20 sm:pt-8 sm:pb-28">
          <Container>
            <SectionHead id="process-h" centred title="How a project with us goes" lead="Six steps. You always know what comes next." />
            <Process steps={steps} />
          </Container>
        </section>

        {/* QUESTIONS */}
        <section id="faq" aria-labelledby="faq-h" className="pb-20 sm:pb-28">
          <Container>
            <div className="grid gap-x-8 gap-y-8 lg:grid-cols-12">
              <div className="lg:col-span-4">
                <h2 id="faq-h" className="text-[clamp(2rem,4vw,3.25rem)] leading-[1.06] tracking-[-0.03em] text-ink">
                  Questions people ask first
                </h2>
                <p className="mt-4 text-[1.08rem] text-ink-soft">
                  Something else?{" "}
                  <a className="whitespace-nowrap text-ink underline decoration-champagne underline-offset-[0.3em] hover:text-champagne-ink" href={tel}>
                    Call {company.phone}
                  </a>
                </p>
              </div>
              <div className="lg:col-span-7 lg:col-start-6">
                <Faq />
              </div>
            </div>
          </Container>
        </section>

        {/* FREE QUOTE */}
        <section id="quote" aria-labelledby="quote-h" className="bg-surface py-20 sm:py-28">
          <Container>
            {/* on a phone the form comes straight after the heading, and what happens next follows it */}
            <div className="grid gap-y-8 lg:grid-cols-12 lg:grid-rows-[auto_1fr] lg:gap-x-8 lg:gap-y-10">
              <div className="lg:col-span-5">
                <h2 id="quote-h" className="text-[clamp(2rem,4vw,3.25rem)] leading-[1.06] tracking-[-0.03em] text-ink">
                  Tell us about your business
                </h2>
                <p className="mt-4 max-w-[38ch] text-[1.08rem] text-ink-soft">A few lines are enough. We will ask about the rest when we talk.</p>
              </div>
              <Spotlight id="quote-form" className="rounded-card border border-line bg-raised p-5 shadow-soft sm:p-10 lg:col-span-7 lg:col-start-6 lg:row-span-2 lg:row-start-1">
                <QuoteForm />
              </Spotlight>
              <div className="mt-4 lg:col-span-5 lg:mt-0">
                <h3 className="text-[1.2rem] text-ink">What happens next</h3>
                <ol className="mt-4 grid max-w-[44ch] gap-4">
                  {nextSteps.map((t, i) => (
                    <li key={t} className="grid grid-cols-[2rem_1fr] gap-3.5 text-ink-soft">
                      <span aria-hidden="true" className="grid size-8 place-items-center rounded-full border border-champagne bg-raised text-[0.95rem] font-medium text-champagne-ink tabular">
                        {i + 1}
                      </span>
                      <span className="pt-0.5">{t}</span>
                    </li>
                  ))}
                </ol>
                <h3 className="mt-10 text-[1.2rem] text-ink">Prefer to talk?</h3>
                <ul className="mt-2 grid">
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
              </div>
            </div>
          </Container>
        </section>
      </main>

      <footer className="pt-6">
        <Container>
          <div className="grid grid-cols-2 gap-8 py-14 sm:py-16 lg:grid-cols-12">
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
                {[...nav.filter((n) => n.href !== "#services"), { label: "Questions", href: "#faq" }].map((n) => (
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
              &copy; {company.founded} {company.name}. Registered MSME: {company.udyam}.
            </span>
          </div>
        </Container>
      </footer>

    </>
  );
}
