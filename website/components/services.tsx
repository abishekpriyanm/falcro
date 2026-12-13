import { ArrowRight, Check } from "lucide-react";
import { services } from "@/lib/content";
import { Button } from "./ui/button";

/*
  What we build: the five services as one plain list, everything readable without opening anything.
  Each row keeps its #svc-<id> anchor, which the menu and the footer link to.
*/
export default function Services() {
  return (
    <div>
      {services.map((s) => (
        <article
          key={s.id}
          id={`svc-${s.id}`}
          aria-labelledby={`svc-${s.id}-h`}
          className="grid gap-x-8 gap-y-5 border-t border-line-strong py-8 sm:py-10 lg:grid-cols-12"
        >
          <div className="lg:col-span-4">
            <h3 id={`svc-${s.id}-h`} className="text-[clamp(1.5rem,2.5vw,2rem)] leading-[1.12] tracking-[-0.025em] text-ink">
              {s.name}
            </h3>
            <p className="mt-2 max-w-[34ch] text-[1.08rem] text-ink-soft">{s.headline}</p>
          </div>
          <ul className="grid content-start gap-2.5 lg:col-span-5">
            {s.points.map((p) => (
              <li key={p} className="grid grid-cols-[18px_1fr] gap-3 leading-normal text-ink">
                <Check className="mt-[0.22em] size-[18px] text-champagne-ink" strokeWidth={2} aria-hidden />
                <span>{p}</span>
              </li>
            ))}
          </ul>
          <p className="max-w-[46ch] text-[0.95rem] leading-normal text-ink-soft lg:col-span-3">
            <span className="block font-medium text-ink">Good for</span>
            {s.goodFor}
          </p>
        </article>
      ))}
      <div className="flex flex-col gap-5 border-t border-line-strong pt-9 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-[1.08rem] text-ink-soft">Choose one, or combine them. Every service starts with a free quote.</p>
        <Button asChild size="lg" className="w-full sm:w-auto">
          <a href="#quote">
            Get a free quote
            <ArrowRight className="size-[18px] transition-transform duration-300 ease-out-quart group-hover/btn:translate-x-0.5" strokeWidth={1.75} aria-hidden />
          </a>
        </Button>
      </div>
    </div>
  );
}
