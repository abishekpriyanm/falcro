import { Check, PackageOpen, Search, type LucideIcon } from "lucide-react";
import { growth, services } from "@/lib/content";

const icons: LucideIcon[] = [Search, Check, PackageOpen];

/*
  How the services work together, in three stages, with one bakery as the running example. The live example above already
  shows the screens, so here each stage gets a single line from the bakery's day, strung on one gold thread.
*/
export default function Growth() {
  return (
    <ol className="grid gap-12 lg:grid-cols-3 lg:gap-8">
      {growth.map((g, i) => {
        const Icon = icons[i];
        return (
          <li key={g.stage} className="relative flex flex-col">
            <h3 className="text-[clamp(1.4rem,2.2vw,1.75rem)] leading-[1.15] tracking-[-0.025em] text-ink">{g.stage}</h3>
            <p className="mt-2 max-w-[34ch] text-[1.08rem] text-ink lg:min-h-[3.4rem]">{g.body}</p>
            <div className="relative mt-6 sm:max-lg:max-w-[28rem]">
              {/* the thread to the next stage, and off the edge of the page after the last */}
              <span aria-hidden="true" className={`absolute top-1/2 left-1/2 hidden h-0.5 bg-champagne lg:block ${i < growth.length - 1 ? "w-[calc(100%+2rem)]" : "w-screen"}`} />
              <div aria-hidden="true" className="relative flex items-center gap-3 rounded-inner bg-raised py-3.5 pr-4 pl-3.5">
                <span className="grid size-9 shrink-0 place-items-center rounded-full bg-champagne text-ink">
                  <Icon className="size-[18px]" strokeWidth={1.75} />
                </span>
                <span className="grid min-w-0 leading-snug">
                  <span className="text-[0.9rem] text-ink-soft">{g.picture.label}</span>
                  <span className="font-display font-bold tracking-[-0.01em] text-ink">{g.picture.value}</span>
                </span>
              </div>
            </div>
            <p className="mt-5 mb-3 max-w-[42ch] text-ink-soft">{g.example}</p>
            <p className="mt-auto flex flex-wrap gap-x-4 text-[0.95rem]">
              {g.services.map((id) => (
                <a key={id} href={`#svc-${id}`} className="inline-flex min-h-11 items-center font-medium text-ink underline decoration-ink/35 underline-offset-[0.3em] transition-colors hover:decoration-ink">
                  {services.find((s) => s.id === id)!.name}
                </a>
              ))}
            </p>
          </li>
        );
      })}
    </ol>
  );
}
