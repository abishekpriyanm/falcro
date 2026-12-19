import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Logo } from "@/components/nav";
import { Button } from "@/components/ui/button";
import { company, QUOTE } from "@/lib/content";

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false, follow: false },
};

export default function NotFound() {
  return (
    <main className="relative flex min-h-[100svh] flex-col items-center justify-center bg-bg px-5 py-16 text-center sm:px-8">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-1/2 h-[420px] w-[min(90vw,560px)] -translate-x-1/2 -translate-y-1/2 rounded-full"
        style={{ background: "radial-gradient(closest-side, rgb(216 167 92 / 0.14), transparent 72%)" }}
      />
      <div className="relative z-10 mx-auto flex max-w-[34rem] flex-col items-center">
        <Logo as="span" className="mb-10" />
        <p className="font-mono text-[0.82rem] font-medium tracking-[0.16em] text-champagne-ink uppercase">404</p>
        <h1 className="mt-3 font-display text-[clamp(2rem,5vw,3.1rem)] leading-[1.06] font-bold tracking-[-0.03em] text-ink">
          This page could not be found.
        </h1>
        <p className="mt-4 max-w-[42ch] text-[1.05rem] leading-relaxed text-ink-soft">
          The link may have moved or been mistyped. Head back to the {company.name} homepage or get in touch for a quote.
        </p>
        <div className="mt-8 flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:items-center">
          <Button asChild size="lg" className="w-full sm:w-auto">
            <Link href="/">
              <ArrowLeft className="size-4" strokeWidth={1.75} aria-hidden />
              Back to home
            </Link>
          </Button>
          <Button asChild variant="secondary" size="lg" className="w-full sm:w-auto">
            <Link href="/#quote">
              {QUOTE}
              <ArrowRight className="size-4 text-champagne-ink" strokeWidth={1.75} aria-hidden />
            </Link>
          </Button>
        </div>
      </div>
    </main>
  );
}
