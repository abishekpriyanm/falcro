"use client";

import * as React from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { cn } from "@/lib/utils";

// shadcn/ui Sheet (Radix Dialog), used for the phone menu.
export const Sheet = Dialog.Root;
export const SheetTrigger = Dialog.Trigger;
export const SheetClose = Dialog.Close;
export const SheetTitle = Dialog.Title;
export const SheetDescription = Dialog.Description;

export function SheetContent({ className, children, ...props }: React.ComponentProps<typeof Dialog.Content>) {
  const ref = React.useRef<HTMLDivElement>(null);
  return (
    <Dialog.Portal>
      <Dialog.Overlay className="fixed inset-0 z-50 bg-ink/20 data-[state=open]:animate-[fade-in_200ms_ease-out] data-[state=closed]:animate-[fade-out_160ms_ease-in]" />
      <Dialog.Content
        ref={ref}
        // Radix would focus the close button and draw its ring at once; focus the sheet instead. Tab still reaches the button.
        onOpenAutoFocus={(e) => {
          e.preventDefault();
          ref.current?.focus();
        }}
        className={cn(
          "fixed inset-0 z-50 flex flex-col bg-bg outline-none data-[state=open]:animate-[sheet-in_260ms_var(--ease-out-expo)] data-[state=closed]:animate-[fade-out_140ms_ease-in]",
          className,
        )}
        {...props}
      >
        {children}
      </Dialog.Content>
    </Dialog.Portal>
  );
}
