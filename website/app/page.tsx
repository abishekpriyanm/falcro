/*
  Falcro Groups, one page. Theme: Navy & Champagne (docs/ui-plan.md). No photographs, by the client's request:
  the page is type, the process ring, the AI diagram, and the logo mark.
  One authored moment per screen: hero words, the statement lighting up, the ring drawing itself.
*/
import { ArrowRight, ArrowUpRight, Mail, Phone } from "lucide-react";
import { company, nav, reasons, services, steps } from "@/lib/content";
import Nav, { Logo } from "@/components/nav";
import Services from "@/components/services";
import Process from "@/components/process";
import QuoteForm from "@/components/quote-form";
import ScrollRevealText from "@/components/scroll-reveal-text";
import Mobius from "@/components/mobius";
import Magnet from "@/components/magnet";
import BorderBeam from "@/components/border-beam";
import { Reveal } from "@/components/reveal";
import { Button } from "@/components/ui/button";

const QUOTE = "Get a free quote";
const HEADLINE = "The digital tools your business runs on";

function Container({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <div className={`mx-auto w-full max-w-[1240px] px-5 sm:px-8 ${className}`}>{children}</div>;
}

function SectionHead({ id, title, quiet, className = "" }: { id: string; title: string; quiet?: string; className?: string }) {
  return (
    <h2 id={id} className={`max-w-[22ch] text-[clamp(2rem,3.8vw,3.25rem)] leading-[1.06] text-ink ${className}`}>
      {title} {quiet ? <span className="text-slate">{quiet}</span> : null}
    </h2>
  );
}

export default function Home() {
  const mail = `mailto:${company.email}?subject=${encodeURIComponent("Free quote request")}`;
  const tel = `tel:${company.phone.replace(/\s+/g, "")}`;
  const facts = [
    { k: "Registered name", v: company.name },
    { k: "MSME (Udyam) number", v: company.udyam },
    { k: "Founded", v: String(company.founded) },
    { k: "Based in", v: `${company.city}, ${company.country}` },
  ];

  return (
    <>
      <Nav />

      <main id="main">
        {/* HERO: one object on a quiet page. The Möbius ring draws itself first, then the words arrive around it.
            The pitch holds to one screen on desktop; the five services run along its bottom edge. */}
        <section id="top" aria-labelledby="hero-h" className="relative isolate overflow-hidden">
          <div
            aria-hidden="true"
            className="pointer-events-none relative mx-auto -mt-4 -mb-10 aspect-square w-[min(90vw,440px)] lg:absolute lg:top-[44%] lg:right-[1.5vw] lg:m-0 lg:w-[min(54vw,800px)] lg:-translate-y-1/2"
          >
            <Mobius />
          </div>
          <Container className="relative flex flex-col pb-10 lg:min-h-[calc(100svh-72px)] lg:justify-between lg:pt-[8vh] lg:pb-10">
            <div className="max-w-[40rem] lg:max-w-[47%]">
              <h1 id="hero-h" className="text-[clamp(3rem,5.7vw,5.6rem)] leading-[0.96] font-light tracking-[-0.04em] text-ink" aria-label={HEADLINE}>
                {HEADLINE.split(" ").map((w, i) => (
                  <span key={i} aria-hidden="true">
                    <span className="blur-word" style={{ ["--i" as string]: i }}>
                      {w}
                    </span>{" "}
                  </span>
                ))}
              </h1>
              <p className="rise-in mt-7 max-w-[31rem] text-[1.12rem] leading-relaxed text-ink-soft sm:text-[1.22rem]" style={{ ["--d" as string]: "880ms" }}>
                Websites, apps, business software, branding, AI automation and SEO optimization. Built fast, and built around how you work.
              </p>
              <div className="rise-in mt-9 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center" style={{ ["--d" as string]: "980ms" }}>
                <Magnet className="w-full sm:w-auto">
                  <Button asChild size="lg" className="w-full sm:w-auto">
                    <a href="#quote">
                      {QUOTE}
                      <ArrowRight className="size-[18px] transition-transform duration-300 ease-out-quart group-hover/btn:translate-x-0.5" strokeWidth={1.75} aria-hidden />
                    </a>
                  </Button>
                </Magnet>
                <Button asChild variant="secondary" size="lg" className="w-full sm:w-auto">
                  <a href="#process">See how we work</a>
                </Button>
              </div>
              <p className="rise-in mt-6 max-w-[34rem] text-[0.98rem] leading-relaxed text-ink-soft" style={{ ["--d" as string]: "1060ms" }}>
                Free quote. Scope and cost agreed in writing before any work begins. Based in {company.city}, call{" "}
                <a className="whitespace-nowrap text-ink underline decoration-champagne underline-offset-[0.25em] transition-colors hover:text-champagne-ink" href={tel}>
                  {company.phone}
                </a>
                .
              </p>
            </div>

            {/* the services as a ruled rail along the hero's bottom edge */}
            <nav aria-label="Our services" className="rise-in mt-14 lg:mt-12" style={{ ["--d" as string]: "1160ms" }}>
              <ul className="grid border-t border-line sm:grid-cols-2 lg:grid-cols-5">
                {services.map((s) => (
                  <li key={s.id} className="group relative border-b border-line lg:border-b-0 lg:[&:not(:first-child)]:border-l lg:[&:not(:first-child)]:pl-5">
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 -top-px h-px origin-left scale-x-0 bg-champagne transition-transform duration-500 ease-out-expo group-hover:scale-x-100 group-focus-within:scale-x-100"
                    />
                    <a href={`#svc-${s.id}`} className="relative flex min-h-11 items-start justify-between gap-3 py-4 lg:block lg:pt-5 lg:pb-1">
                      <span className="block text-[0.98rem] font-medium text-ink transition-colors duration-200 group-hover:text-champagne-ink lg:pr-8">{s.name}</span>
                      <span className="hidden text-sm leading-snug text-slate lg:mt-1 lg:block lg:pr-4">{s.headline}</span>
                      <ArrowUpRight
                        className="size-4 shrink-0 text-slate transition-[transform,color] duration-300 ease-out-quart group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-champagne-ink lg:absolute lg:top-5 lg:right-3"
                        strokeWidth={1.75}
                        aria-hidden
                      />
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          </Container>
        </section>

        {/* WHO WE ARE: one statement that lights up word by word */}
        <section id="about" aria-labelledby="about-h" className="py-28 sm:py-36">
          <Container>
            <h2 id="about-h" className="sr-only">
              Who we are
            </h2>
            <ScrollRevealText
              className="max-w-[26ch] font-display text-[clamp(1.85rem,3.9vw,3.4rem)] leading-[1.14] tracking-[-0.025em]"
              parts={[
                {
                  text: "Falcro Groups builds the websites, apps, designs and AI tools a business runs on. Fal is for the falcon, fast. Cro is for the crow, knowledgeable. We deliver quickly, with real understanding of your business.",
                },
              ]}
            />
            {/* the company's checkable facts, set as a plain record under the statement */}
            <dl className="mt-14 grid gap-y-3.5 border-y border-line py-6 lg:grid-cols-4 lg:gap-x-8 lg:py-7">
              {facts.map((f) => (
                <div key={f.k} className="flex items-baseline justify-between gap-4 lg:block">
                  <dt className="text-sm text-slate">{f.k}</dt>
                  <dd className="text-right whitespace-nowrap text-ink tabular-nums lg:mt-1 lg:text-left">{f.v}</dd>
                </div>
              ))}
              {company.founders.length ? (
                <div className="lg:col-span-4">
                  <dt className="text-sm text-slate">Founders</dt>
                  <dd className="mt-1 flex flex-wrap gap-x-8 gap-y-2 text-ink">
                    {company.founders.map((p) => (
                      <span key={p.name}>
                        {p.linkedin ? (
                          <a className="underline decoration-champagne underline-offset-[0.25em] hover:text-champagne-ink" href={p.linkedin} rel="noopener" target="_blank">
                            {p.name}
                          </a>
                        ) : (
                          p.name
                        )}
                        <span className="text-slate">, {p.role}</span>
                      </span>
                    ))}
                  </dd>
                </div>
              ) : null}
            </dl>
            <Reveal className="mt-20 grid gap-10 sm:grid-cols-3 sm:gap-8">
              {[
                { t: "Seen before it is built", d: "You approve the look and layout first, then follow the build in stages." },
                { t: "Tested before launch", d: "Everything is checked and fixed before it goes live, not after." },
                { t: "Supported after launch", d: "We stay available for help and updates once you are live." },
              ].map((f) => (
                <div key={f.t} className="border-t border-line-strong pt-6">
                  <h3 className="font-display text-[1.3rem] leading-snug font-medium tracking-[-0.015em] text-ink">{f.t}</h3>
                  <p className="mt-2.5 max-w-[34ch] leading-relaxed text-ink-soft">{f.d}</p>
                </div>
              ))}
            </Reveal>
          </Container>
        </section>

        {/* SERVICES */}
        <section id="services" aria-labelledby="services-h" className="scroll-mt-16 border-y border-line bg-surface py-24 sm:py-32">
          <Container>
            <div className="mb-12 flex flex-col gap-6 sm:mb-16 lg:flex-row lg:items-end lg:justify-between">
              <SectionHead id="services-h" title="What we build." quiet="Every project starts with a free quote." />
            </div>
            <Services />
          </Container>
        </section>

        {/* HOW WE WORK */}
        <section id="process" aria-labelledby="process-h" className="scroll-mt-16 py-20 sm:py-28">
          <Container>
            <SectionHead id="process-h" title="How we work, in 6 steps." quiet="You always know what comes next." className="mb-10 sm:mb-14" />
            <Process steps={steps} />
          </Container>
        </section>

        {/* PROJECTS: left out until the team says which projects to show. */}

        {/* WHY US */}
        <section id="why" aria-labelledby="why-h" className="scroll-mt-16 border-t border-line py-24 sm:py-32">
          <Container>
            <div className="grid gap-12 lg:grid-cols-12 lg:gap-8">
              <div className="lg:col-span-5">
                <SectionHead id="why-h" title="Why businesses choose Falcro Groups" />
                <p className="mt-6 max-w-[36ch] text-[1.1rem] text-ink-soft">A written plan before work begins, and support after launch.</p>
              </div>
              <Reveal className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
                {reasons.map((r) => (
                  <div key={r.title} className="group relative rounded-card border border-line bg-raised p-7 transition-colors duration-300 hover:border-line-strong">
                    <BorderBeam />
                    <h3 className="font-sans text-[1.1rem] font-medium tracking-[-0.01em] text-ink">{r.title}</h3>
                    <p className="mt-2.5 text-ink-soft">{r.body}</p>
                  </div>
                ))}
              </Reveal>
            </div>
          </Container>
        </section>

        {/* FREE QUOTE */}
        <section id="quote" aria-labelledby="quote-h" className="scroll-mt-16 border-y border-line bg-surface py-24 sm:py-32">
          <Container>
            <div className="grid gap-12 lg:grid-cols-12 lg:gap-8">
              <div className="lg:col-span-5">
                <SectionHead id="quote-h" title={QUOTE} />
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
              <div className="rounded-[18px] border border-line bg-bg p-6 shadow-soft sm:p-10 lg:col-span-7">
                <QuoteForm />
              </div>
            </div>
          </Container>
        </section>
      </main>

      <footer aria-labelledby="close-h" className="pt-24 sm:pt-32">
        <Container>
          <div className="flex flex-col gap-10 border-b border-line pb-20 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <h2 id="close-h" className="max-w-[16ch] text-[clamp(2.4rem,5vw,4.25rem)] leading-[1.02] tracking-[-0.03em] text-ink">
                Tell us what your business needs
              </h2>
              <p className="mt-5 text-[1.1rem] text-ink-soft">Every project starts with a free quote and a plan in writing.</p>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <Magnet className="w-full sm:w-auto">
                <Button asChild size="lg" className="h-16 w-full px-10 text-[1.05rem] sm:w-auto">
                  <a href="#quote">
                    {QUOTE}
                    <ArrowRight className="size-5 transition-transform duration-300 ease-out-quart group-hover/btn:translate-x-0.5" strokeWidth={1.75} aria-hidden />
                  </a>
                </Button>
              </Magnet>
              <Button asChild variant="secondary" size="lg" className="h-16 w-full px-8 text-[1.05rem] sm:w-auto">
                <a href={mail}>
                  <Mail className="size-5" strokeWidth={1.75} aria-hidden />
                  Email us
                </a>
              </Button>
            </div>
          </div>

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
                  <a className="inline-flex min-h-11 items-center text-ink-soft transition-colors hover:text-champagne-ink lg:min-h-9" href="#about">
                    Who we are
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
          <p className="mx-auto -mb-[0.24em] max-w-[1240px] px-3 text-center font-display text-[clamp(6rem,24.5vw,21rem)] leading-[0.8] font-medium tracking-[-0.04em] text-[#e9e3d7]">
            Falcro
          </p>
        </div>
      </footer>

    </>
  );
}
