import type { Metadata } from "next";
import { ArrowDown, ArrowRight, ArrowUpRight } from "lucide-react";
import { Logo } from "@/components/nav";
import { Button } from "@/components/ui/button";
import { company, projects, QUOTE } from "@/lib/content";
import Stage from "./stage";
import "./prototype.css";

export const metadata: Metadata = {
  title: { absolute: "Falcro Groups | Motion study" },
  robots: {
    index: false,
    follow: false,
    nocache: true,
    googleBot: {
      index: false,
      follow: false,
      noimageindex: true,
    },
  },
};

export default function Prototype() {
  const site = projects.find((p) => p.customer === "Soul Bowl")!.products[0];
  const app = projects.find((p) => p.customer === "Soul Bowl App")!.products[0];
  return (
    <div id="top" className="study">
      <script dangerouslySetInnerHTML={{ __html: `try{if(!location.hash&&!sessionStorage.getItem("falcro-study")&&!matchMedia("(prefers-reduced-motion: reduce)").matches){document.documentElement.classList.add("study-loading");setTimeout(()=>document.documentElement.classList.remove("study-loading"),1800)}}catch{}` }} />
      <Stage />
      <a href="#offer" className="skip-offer">Skip to content</a>
      <main>
        <section className="opening" aria-labelledby="offer">
          <div className="wrap">
            <header>
              <a href="/" aria-label="Falcro Groups home"><Logo as="span" /></a>
              <nav aria-label="Main">
                <a href="#showcase">Work</a>
                <a href="/#services">Services</a>
                <a href="/#process">How we work</a>
              </nav>
              <Button asChild variant="secondary"><a href={`tel:${company.phone.replace(/\s+/g, "")}`}>Call Falcro <ArrowUpRight size={17} /></a></Button>
            </header>
            <div className="pair">
              <div className="copy">
                <h1 id="offer" tabIndex={-1}>Custom software<br /><em>for your business.</em></h1>
                <p>We build websites and apps that connect what your customers do online with how your team handles orders, payments and delivery.</p>
                <div className="actions">
                  <Button asChild size="lg"><a href="/#quote">{QUOTE} <ArrowRight size={18} /></a></Button>
                  <a href="#showcase">Explore our work <ArrowDown size={17} /></a>
                </div>
              </div>
              <div className="sculpture" aria-hidden="true">
                <img src="/falcro-mark.png" alt="" width="510" height="440" />
              </div>
            </div>
            <div className="base"><span>Based in Chennai, India</span><span>Registered MSME</span></div>
          </div>
        </section>
        <section id="showcase" aria-labelledby="case-title">
          <div className="wrap pair">
            <div className="copy">
              <h2 id="case-title">Two brands.<br /><em>One order system.</em></h2>
              <p>Two meal brands, Mighty Kitchen and Soul Bowl, with websites, phone apps and kitchen software that work from the same orders.</p>
              <div className="actions">
                <Button asChild size="lg"><a href="/#work">View all projects <ArrowRight size={17} /></a></Button>
                <a href="/#try">Try a live example <ArrowUpRight size={16} /></a>
              </div>
            </div>
            <div className="devices">
              <a className="desktop" href={site.link} aria-label="Visit Soul Bowl">
                <img src={site.image} alt={site.alt} width="1600" height="1000" />
              </a>
              <a className="phone" href="/#work" aria-label="Explore the customer app with sample data">
                <img src={app.image} alt={app.alt} width="780" height="1688" />
              </a>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
