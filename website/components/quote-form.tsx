"use client";

import { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { ArrowRight, LoaderCircle, Phone } from "lucide-react";
import { company, services } from "@/lib/content";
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
  service: z.string().refine((v) => (serviceIds as readonly string[]).includes(v), "Choose the service you need, or Not sure yet."),
  project: z.string().trim().min(10, "Write a line or two about what you need."),
});
type Values = z.infer<typeof schema>;

export const SERVICE_EVENT = "falcro:service";

const field =
  "h-12 w-full rounded-inner border border-line-strong bg-raised px-4 text-[0.95rem] text-ink outline-none transition-[border-color,box-shadow] duration-200 hover:border-slate/60 focus:border-ink focus:shadow-[0_0_0_3px_rgb(184_149_94/0.25)] aria-[invalid=true]:border-danger";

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
  const {
    register,
    control,
    handleSubmit,
    setValue,
    reset,
    formState: { errors },
  } = useForm<Values>({ resolver: zodResolver(schema), defaultValues: { name: "", phone: "", service: "", project: "" }, mode: "onTouched" });

  // A "Request a ... quote" link (?service=<id>#quote) chooses that service.
  useEffect(() => {
    const choose = (id: string | null) => {
      if (id && (serviceIds as readonly string[]).includes(id)) setValue("service", id, { shouldValidate: false });
    };
    choose(new URLSearchParams(window.location.search).get("service"));
    const on = (e: Event) => choose((e as CustomEvent<string>).detail);
    window.addEventListener(SERVICE_EVENT, on);
    return () => window.removeEventListener(SERVICE_EVENT, on);
  }, [setValue]);

  const onSubmit = async (v: Values) => {
    const serviceName = services.find((s) => s.id === v.service)?.name ?? "Not sure yet";
    const subject = `Free quote request: ${serviceName}`;

    if (!company.web3formsKey && !company.formEndpoint) {
      // No form service yet: open the visitor's mail app with the request written out.
      const body = `Name: ${v.name}\nPhone: ${v.phone}\nService: ${serviceName}\n\n${v.project}`;
      window.location.href = `mailto:${company.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      setMailed(true);
      return;
    }

    setSending(true);
    try {
      const url = company.web3formsKey ? "https://api.web3forms.com/submit" : company.formEndpoint;
      const payload = { ...v, service: serviceName, subject, ...(company.web3formsKey ? { access_key: company.web3formsKey, from_name: "Falcro website" } : {}) };
      const res = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify(payload) });
      if (!res.ok) throw new Error(String(res.status));
      reset();
      setMailed(false);
      toast.success("Your quote request is in", { description: "We will reply by phone or email, usually within a working day." });
    } catch {
      toast.error("The request did not send", {
        description: `Check your connection and try again, or call us on ${company.phone}.`,
      });
    } finally {
      setSending(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="grid gap-5 sm:grid-cols-2">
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
      <div className="grid content-start gap-2 sm:col-span-2">
        <label id="f-service-label" className="text-sm font-medium text-ink">
          Service needed
        </label>
        <Controller
          control={control}
          name="service"
          render={({ field: f }) => (
            <Select value={f.value} onValueChange={f.onChange} name={f.name}>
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
      <div className="flex flex-col items-start gap-3 sm:col-span-2 sm:flex-row sm:items-center sm:justify-between">
        <Button type="submit" size="lg" disabled={sending} className="w-full sm:w-auto">
          {sending ? <LoaderCircle className="size-4 animate-spin" aria-hidden /> : null}
          {sending ? "Sending" : "Get a free quote"}
          {!sending && <ArrowRight className="size-4 transition-transform duration-300 group-hover/btn:translate-x-0.5" aria-hidden />}
        </Button>
        <p className="text-sm text-slate">Free, and you are not committed to anything.</p>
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
