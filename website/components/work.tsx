import { ArrowUpRight } from "lucide-react";
import type { Project } from "@/lib/content";

/* Selected projects: one wide row each, with the customer's own words beside the project they are about.
   Content and rules: `projects` in lib/content.ts. The page leaves this section out while that list is empty. */
export default function Work({ projects }: { projects: Project[] }) {
  return (
    <div className="grid gap-16 sm:gap-20">
      {projects.map((p) => (
        <article key={p.title} className="grid gap-x-12 gap-y-7 lg:grid-cols-12 lg:items-start">
          <img src={p.image} alt={`Screenshot of ${p.title}`} width={1600} height={1000} loading="lazy" className="aspect-[16/10] w-full rounded-card border border-line-strong object-cover object-top lg:col-span-7" />
          <div className="lg:col-span-5">
            <h3 className="text-[clamp(1.5rem,2.5vw,2rem)] leading-[1.12] tracking-[-0.025em] text-ink">{p.title}</h3>
            <dl className="mt-5 grid gap-4">
              {(
                [
                  ["The problem", p.problem],
                  ["What we built", p.solution],
                  ["The result", p.result],
                ] as const
              ).map(([term, text]) =>
                text ? (
                  <div key={term}>
                    <dt className="font-medium text-ink">{term}</dt>
                    <dd className="max-w-[52ch] text-ink-soft">{text}</dd>
                  </div>
                ) : null,
              )}
            </dl>
            {p.quote ? (
              <figure className="mt-6 border-t border-line-strong pt-5">
                <blockquote className="max-w-[46ch] text-[1.08rem] text-ink">“{p.quote.text}”</blockquote>
                <figcaption className="mt-2 text-[0.95rem] text-slate">
                  {p.quote.name}, {p.quote.role}
                </figcaption>
              </figure>
            ) : null}
            {p.link ? (
              <a href={p.link} target="_blank" rel="noreferrer" className="mt-4 inline-flex min-h-11 items-center gap-1.5 font-medium text-ink underline decoration-champagne underline-offset-[0.3em] transition-colors hover:text-champagne-ink">
                Visit the live site
                <ArrowUpRight className="size-4" strokeWidth={1.75} aria-hidden />
              </a>
            ) : null}
          </div>
        </article>
      ))}
    </div>
  );
}
