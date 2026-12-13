import type { ReactNode } from "react";

/* The top of each stage: its number and name, then what the customer or owner sees there. */
export function StageHead({ n, name, children }: { n: number; name: string; children: ReactNode }) {
  return (
    <>
      <h3 className="flex items-center gap-3 text-[clamp(1.3rem,2vw,1.6rem)] leading-[1.2] text-ink">
        <span className="grid size-8 shrink-0 place-items-center rounded-full border border-champagne bg-champagne-wash/75 font-sans text-[0.95rem] font-medium tracking-normal text-champagne-ink tabular">{n}</span>
        {name}
      </h3>
      <p className="mt-2.5 text-[1.02rem] leading-snug text-ink-soft">{children}</p>
    </>
  );
}

/* Says what the picture below it is, so nobody takes a sample for a real search result or a finished project. */
export function SampleNote({ children }: { children: ReactNode }) {
  return (
    <figcaption className="mb-3 text-[0.85rem] leading-snug text-slate">
      <span className="mr-2 inline-block rounded-full bg-champagne-wash px-2 py-0.5 font-medium text-ink">Sample</span>
      {children}
    </figcaption>
  );
}
