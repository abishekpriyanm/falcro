import { Plus } from "lucide-react";
import { faqs } from "@/lib/content";

// The browser's own <details>: works with scripts off, and the browser's page search can open an answer.
// The shared name keeps one answer open at a time.
export default function Faq() {
  return (
    <div className="border-b border-line-strong">
      {faqs.map((f, i) => (
        <details
          key={f.q}
          name="faq"
          open={i === 0}
          className="faq group border-t border-line-strong transition-colors duration-250 open:bg-raised/70"
        >
          <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-4 px-3 py-4 font-display text-[1.12rem] font-bold tracking-[-0.015em] text-ink transition-colors hover:text-champagne-ink sm:px-4 [&::-webkit-details-marker]:hidden">
            <span>{f.q}</span>
            <span
              aria-hidden="true"
              className="grid size-8 shrink-0 place-items-center rounded-full border border-line-strong bg-raised text-champagne-ink transition-[transform,background-color,border-color] duration-300 ease-out-quart group-hover:border-champagne group-open:rotate-45 group-open:border-champagne group-open:bg-champagne group-open:text-ink"
            >
              <Plus className="size-4" strokeWidth={2} />
            </span>
          </summary>
          <p className="max-w-[62ch] px-3 pr-12 pb-6 text-[1.02rem] leading-relaxed text-ink-soft sm:px-4">{f.a}</p>
        </details>
      ))}
    </div>
  );
}
