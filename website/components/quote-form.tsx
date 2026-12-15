"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { ArrowRight, Check, LoaderCircle, Phone } from "lucide-react";
import { company, services } from "@/lib/content";
import { useStill } from "@/lib/use-still";
import { cn } from "@/lib/utils";
import { Button } from "./ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";

const serviceIds = [...services.map((s) => s.id), "not-sure"] as const;

const schema = z.object({
  name: z.string().trim().min(2, "Write your name."),
  phone: z
    .string()
    .trim()
    .regex(/^[+()\d\s-]{7,20}$/, "Write a phone number we can call or message.")
    .refine((v) => {
      const digits = v.replace(/\D/g, "").length;
      return digits >= 7 && digits <= 15;
    }, "Write a phone number we can call or message."),
  email: z
    .string()
    .trim()
    .refine((v) => v === "" || z.email().safeParse(v).success, "Check the email address, or leave it empty."),
  business: z.string().trim().max(80, "Use a shorter business name."),
  service: z.string().refine((v) => (serviceIds as readonly string[]).includes(v), "Choose the service you need, or Not sure yet."),
  project: z.string().trim().min(10, "Write a line or two about what you need."),
});
type Values = z.infer<typeof schema>;
// the same fields with nothing checked: a half-written phone number is worth keeping too
const draft = z.object({ name: z.string(), phone: z.string(), email: z.string(), business: z.string(), service: z.string(), project: z.string() });
const DRAFT = "falcro-quote";

// Sent by the live example: the service chosen there, and the business name if the visitor typed one.
export const SERVICE_EVENT = "falcro:service";
export type ServiceChoice = { service: string; business?: string };
// With no form service set, the request goes out through the visitor's own mail app, and the form says so before they press.
const sendsByMailApp = !company.web3formsKey && !company.formEndpoint;
const serviceName = (id: string) => services.find((s) => s.id === id)?.name ?? "Not sure yet";

const field =
  "h-12 w-full rounded-inner border border-slate/80 bg-raised px-4 text-[0.95rem] text-ink outline-none transition-[border-color,box-shadow] hover:border-slate focus:border-ink focus:shadow-[0_0_0_3px_rgb(184_149_94/0.25)] aria-[invalid=true]:border-danger";

function Err({ id, msg }: { id: string; msg?: string }) {
  return (
    <p id={id} className={cn("text-sm text-danger", !msg && "sr-only")} aria-live="polite">
      {msg ?? ""}
    </p>
  );
}

export default function QuoteForm() {
  const [sending, setSending] = useState(false);
  const [mailed, setMailed] = useState(false);
  const [sent, setSent] = useState<{ email: boolean; height: number } | null>(null);
  const form = useRef<HTMLFormElement>(null);
  const thanks = useRef<HTMLHeadingElement>(null);
  const [chosen, setChosen] = useState(""); // a service picked elsewhere on the page, named at the top of the form
  const still = useStill();
  const {
    register,
    control,
    handleSubmit,
    setValue,
    getFieldState,
    getValues,
    watch,
    reset,
    formState: { errors, dirtyFields },
  } = useForm<Values>({ resolver: zodResolver(schema), defaultValues: { name: "", phone: "", email: "", business: "", service: "", project: "" }, mode: "onTouched" });

  void dirtyFields; // read while rendering, or react-hook-form does not keep track of which fields were edited

  // What has been written survives a reload. It stays in this browser tab, and goes when the tab is closed or the
  // request is sent.
  useEffect(() => {
    try {
      const kept = draft.partial().safeParse(JSON.parse(sessionStorage.getItem(DRAFT) ?? "null"));
      if (kept.success)
        for (const [k, v] of Object.entries(kept.data) as [keyof Values, string][])
          if (v && !getValues(k)) setValue(k, v, { shouldDirty: true });
    } catch {} // storage switched off, or something else's value: start empty
    const sub = watch((v) => {
      try {
        if (Object.values(v).some(Boolean)) sessionStorage.setItem(DRAFT, JSON.stringify(v));
        else sessionStorage.removeItem(DRAFT);
      } catch {}
    });
    return () => sub.unsubscribe();
  }, [getValues, setValue, watch]);

  useEffect(() => {
    if (!sent) return;
    thanks.current?.focus({ preventScroll: true });
    thanks.current?.scrollIntoView({ block: "center" });
  }, [sent]);

  // A ?service=<id>#quote link, or a choice in the live example, fills the form in.
  useEffect(() => {
    const choose = ({ service, business }: ServiceChoice) => {
      if (!(serviceIds as readonly string[]).includes(service)) return;
      setValue("service", service, { shouldValidate: false });
      setChosen(service);
      // a business name the visitor wrote here themselves stays as it is
      if (business && !getFieldState("business").isDirty) setValue("business", business);
    };
    choose({ service: new URLSearchParams(window.location.search).get("service") ?? "" });
    const on = (e: Event) => choose((e as CustomEvent<ServiceChoice>).detail);
    window.addEventListener(SERVICE_EVENT, on);
    return () => window.removeEventListener(SERVICE_EVENT, on);
  }, [setValue, getFieldState]);

  const onSubmit = async (v: Values) => {
    const service = serviceName(v.service);
    const subject = `Free quote request: ${service}`;

    if (sendsByMailApp) {
      // No form service yet: open the visitor's mail app with the request written out.
      const body = [`Name: ${v.name}`, `Phone: ${v.phone}`, v.email && `Email: ${v.email}`, v.business && `Business: ${v.business}`, `Service: ${service}`, `\n${v.project}`].filter(Boolean).join("\n");
      window.location.href = `mailto:${company.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      setMailed(true);
      return;
    }

    setSending(true);
    try {
      const url = company.web3formsKey ? "https://api.web3forms.com/submit" : company.formEndpoint;
      // an empty optional field becomes undefined, which JSON leaves out
      const payload = { ...v, email: v.email || undefined, business: v.business || undefined, service, subject, ...(company.web3formsKey ? { access_key: company.web3formsKey, from_name: "Falcro website" } : {}) };
      const res = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify(payload) });
      if (!res.ok) throw new Error(String(res.status));
      const height = form.current?.offsetHeight ?? 0; // the card keeps its size, so the page does not jump
      reset();
      setChosen("");
      setMailed(false);
      setSent({ email: !!v.email, height });
    } catch {
      toast.error("The request did not send", {
        description: `Check your connection and try again, or call us on ${company.phone}.`,
      });
    } finally {
      setSending(false);
    }
  };

  if (sent)
    return (
      <div role="status" style={{ minHeight: sent.height }} className="relative z-10 grid content-center justify-items-center gap-4 text-center">
        <span aria-hidden="true" className="grid size-16 place-items-center rounded-full bg-champagne text-ink">
          <Check className="size-7" strokeWidth={2} />
        </span>
        <h3 ref={thanks} tabIndex={-1} className="text-[1.6rem] leading-tight text-ink outline-none">
          Your quote request is in
        </h3>
        <p className="max-w-[36ch] text-ink-soft">We will reply by phone{sent.email ? " or email" : ""}, usually within a working day.</p>
        <Button variant="secondary" onClick={() => setSent(null)} className="mt-2 cursor-pointer">
          Send another request
        </Button>
      </div>
    );

  return (
    <form ref={form} onSubmit={handleSubmit(onSubmit)} noValidate className="relative z-10 grid gap-5 sm:grid-cols-2">
      {/* on a phone the service field itself is further down, so say here what was chosen */}
      <AnimatePresence initial={false}>
        {chosen ? (
          <motion.p
            key={chosen}
            role="status"
            initial={still ? false : { opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            className="rounded-inner border border-champagne/40 bg-champagne-wash px-4 py-3 text-ink sm:col-span-2"
          >
            You chose: <span className="font-medium">{serviceName(chosen)}</span>
          </motion.p>
        ) : (
          <p role="status" className="sr-only" />
        )}
      </AnimatePresence>
      <div className="grid content-start gap-2">
        <label htmlFor="f-name" className="text-sm font-medium text-ink">
          Name
        </label>
        <input id="f-name" type="text" autoComplete="name" className={field} aria-invalid={!!errors.name} aria-describedby="f-name-err" {...register("name")} />
        <Err id="f-name-err" msg={errors.name?.message} />
      </div>
      <div className="grid content-start gap-2">
        <label htmlFor="f-phone" className="text-sm font-medium text-ink">
          Phone number
        </label>
        <input
          id="f-phone"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          className={field}
          aria-invalid={!!errors.phone}
          aria-describedby="f-phone-err"
          {...register("phone")}
        />
        <Err id="f-phone-err" msg={errors.phone?.message} />
      </div>
      <div className="grid content-start gap-2">
        <label htmlFor="f-email" className="text-sm font-medium text-ink">
          Email <span className="font-normal text-slate">(optional)</span>
        </label>
        <input id="f-email" type="email" inputMode="email" autoComplete="email" className={field} aria-invalid={!!errors.email} aria-describedby="f-email-err" {...register("email")} />
        <Err id="f-email-err" msg={errors.email?.message} />
      </div>
      <div className="grid content-start gap-2">
        <label htmlFor="f-business" className="text-sm font-medium text-ink">
          Business name <span className="font-normal text-slate">(optional)</span>
        </label>
        <input id="f-business" type="text" autoComplete="organization" className={field} aria-invalid={!!errors.business} aria-describedby="f-business-err" {...register("business")} />
        <Err id="f-business-err" msg={errors.business?.message} />
      </div>
      <div className="grid content-start gap-2 sm:col-span-2">
        <label id="f-service-label" className="text-sm font-medium text-ink">
          Service needed
        </label>
        <Controller
          control={control}
          name="service"
          render={({ field: f }) => (
            <Select
              value={f.value}
              onValueChange={(v) => {
                f.onChange(v);
                setChosen(""); // changed here, so the line above no longer says anything new
              }} name={f.name}>
              <SelectTrigger
                id="f-service"
                aria-labelledby="f-service-label"
                aria-invalid={!!errors.service}
                aria-describedby="f-service-err"
                onBlur={f.onBlur}
              >
                <SelectValue placeholder="Choose a service" />
              </SelectTrigger>
              <SelectContent>
                {services.map((s) => (
                  <SelectItem key={s.id} value={s.id}>
                    {s.name}
                  </SelectItem>
                ))}
                <SelectItem value="not-sure">Not sure yet</SelectItem>
              </SelectContent>
            </Select>
          )}
        />
        <Err id="f-service-err" msg={errors.service?.message} />
      </div>
      <div className="grid content-start gap-2 sm:col-span-2">
        <label htmlFor="f-brief" className="text-sm font-medium text-ink">
          About your project
        </label>
        <textarea
          id="f-brief"
          rows={4}
          className={cn(field, "h-auto min-h-32 resize-y py-3 leading-relaxed")}
          aria-invalid={!!errors.project}
          aria-describedby="f-brief-err"
          placeholder="For example: a website for our bakery with online orders"
          {...register("project")}
        />
        <Err id="f-brief-err" msg={errors.project?.message} />
      </div>
      {sendsByMailApp ? <p className="text-[0.95rem] text-ink-soft sm:col-span-2">Your mail app opens with this written out. Press Send there to reach us.</p> : null}
      <div className="flex flex-col items-start gap-3 sm:col-span-2 sm:flex-row sm:items-center sm:justify-between">
        <Button type="submit" size="lg" disabled={sending} className="w-full sm:w-auto">
          {sending ? <LoaderCircle className="size-4 animate-spin" aria-hidden /> : null}
          {sending ? "Sending" : "Get a free quote"}
          {!sending && <ArrowRight className="size-4 transition-transform duration-300 group-hover/btn:translate-x-0.5" aria-hidden />}
        </Button>
        <p className="max-w-[36ch] text-sm text-slate">Free, and you are not committed to anything. We use these details only to reply to you.</p>
      </div>
      {mailed && (
        <div role="status" className="grid gap-3 rounded-inner bg-surface p-4 text-sm leading-relaxed text-ink-soft sm:col-span-2">
          <p>
            Your request is written out in your mail app. Press Send there to reach us. If no mail app opened, call us or email{" "}
            <a href={`mailto:${company.email}`} className="font-medium text-ink underline decoration-champagne underline-offset-[0.25em]">
              {company.email}
            </a>
            .
          </p>
          <div>
            <Button asChild variant="secondary" size="sm" className="h-11 px-5">
              <a href={`tel:${company.phone.replace(/\s+/g, "")}`}>
                <Phone className="size-4" strokeWidth={1.75} aria-hidden />
                Call us
              </a>
            </Button>
          </div>
        </div>
      )}
    </form>
  );
}
