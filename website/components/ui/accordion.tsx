"use client";

import * as React from "react";
import * as A from "@radix-ui/react-accordion";
import { Plus } from "lucide-react";
import { cn } from "@/lib/utils";

// shadcn/ui Accordion (Radix), used for the services on phones.
export const Accordion = A.Root;

export function AccordionItem({ className, ...props }: React.ComponentProps<typeof A.Item>) {
  return <A.Item className={cn("border-b border-line", className)} {...props} />;
}

export function AccordionTrigger({ className, children, ...props }: React.ComponentProps<typeof A.Trigger>) {
  return (
    <A.Header className="flex">
      <A.Trigger
        className={cn(
          "group flex flex-1 items-center justify-between gap-4 py-5 text-left outline-none focus-visible:outline-2 focus-visible:outline-ink",
          className,
        )}
        {...props}
      >
        {children}
        <span className="grid size-9 shrink-0 place-items-center rounded-full border border-line-strong text-ink transition-[transform,background-color] duration-300 ease-out-quart group-data-[state=open]:rotate-45 group-data-[state=open]:bg-champagne group-data-[state=open]:border-champagne">
          <Plus className="size-4" strokeWidth={1.75} aria-hidden />
        </span>
      </A.Trigger>
    </A.Header>
  );
}

export function AccordionContent({ className, children, ...props }: React.ComponentProps<typeof A.Content>) {
  return (
    <A.Content
      className="overflow-hidden data-[state=closed]:animate-[accordion-up_240ms_var(--ease-out-quart)] data-[state=open]:animate-[accordion-down_320ms_var(--ease-out-expo)]"
      {...props}
    >
      <div className={cn("pb-6", className)}>{children}</div>
    </A.Content>
  );
}
