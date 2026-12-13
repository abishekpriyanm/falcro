import { Plus } from "lucide-react";
import { faqs } from "@/lib/content";

// The browser's own <details>: works with scripts off, and the browser's page search can open an answer.
// The shared name keeps one answer open at a time.
export default function Faq() {
  return (
    <div className="border-b border-line-strong">
      {faqs.map((f, i) => (
        <details key={f.q} name="faq" open={i === 0} className="faq group border-t border-line-strong">
          <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-4 py-4 font-display text-[1.12rem] font-bold tracking-[-0.015em] text-ink transition-colors hover:text-champagne-ink [&::-webkit-details-marker]:hidden">
            {f.q}
            <Plus className="size-5 shrink-0 text-champagne-ink transition-transform duration-300 ease-out-quart group-open:rotate-45" strokeWidth={1.75} aria-hidden />
          </summary>
          <p className="max-w-[62ch] pr-9 pb-6 text-[1.02rem] text-ink-soft">{f.a}</p>
        </details>
      ))}
    </div>
  );
}
