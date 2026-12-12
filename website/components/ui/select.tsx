"use client";

import * as React from "react";
import * as S from "@radix-ui/react-select";
import { Check, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

// shadcn/ui Select (Radix), used for "Service needed" in the quote form.
export const Select = S.Root;
export const SelectValue = S.Value;

export function SelectTrigger({ className, children, ...props }: React.ComponentProps<typeof S.Trigger>) {
  return (
    <S.Trigger
      className={cn(
        "flex h-12 w-full items-center justify-between gap-2 rounded-inner border border-line-strong bg-raised px-4 text-left text-[0.95rem] text-ink outline-none transition-[border-color,box-shadow] duration-200 hover:border-slate/60 focus-visible:border-ink focus-visible:shadow-[0_0_0_3px_rgb(184_149_94/0.25)] data-[placeholder]:text-slate aria-[invalid=true]:border-danger",
        className,
      )}
      {...props}
    >
      {children}
      <S.Icon asChild>
        <ChevronDown className="size-4 text-slate" strokeWidth={1.75} aria-hidden />
      </S.Icon>
    </S.Trigger>
  );
}

export function SelectContent({ className, children, ...props }: React.ComponentProps<typeof S.Content>) {
  return (
    <S.Portal>
      <S.Content
        position="popper"
        sideOffset={6}
        className={cn(
          "z-50 max-h-[min(var(--radix-select-content-available-height),360px)] w-[var(--radix-select-trigger-width)] overflow-hidden rounded-card border border-line bg-raised p-1.5 shadow-lift data-[state=open]:animate-[pop-in_180ms_var(--ease-out-quart)]",
          className,
        )}
        {...props}
      >
        <S.Viewport>{children}</S.Viewport>
      </S.Content>
    </S.Portal>
  );
}

export function SelectItem({ className, children, ...props }: React.ComponentProps<typeof S.Item>) {
  return (
    <S.Item
      className={cn(
        "relative flex cursor-pointer select-none items-center rounded-inner py-2.5 pl-3 pr-9 text-[0.95rem] text-ink outline-none data-[highlighted]:bg-surface data-[state=checked]:font-medium",
        className,
      )}
      {...props}
    >
      <S.ItemText>{children}</S.ItemText>
      <S.ItemIndicator className="absolute right-3 inline-flex">
        <Check className="size-4 text-champagne-ink" strokeWidth={2} aria-hidden />
      </S.ItemIndicator>
    </S.Item>
  );
}
