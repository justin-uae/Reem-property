"use client";

import Link from "next/link";
import ReCAPTCHA from "react-google-recaptcha";
import { useEffect, useRef, useState, useSyncExternalStore, type FormEvent, type ReactNode } from "react";
import { track } from "@/lib/analytics";
import { defaultCountry } from "@/lib/countries";
import {
  budgetLabel,
  fullPhone,
  MESSAGE_MAX,
  unitLabel,
  validateContact,
  type Category,
  type FieldErrors,
  type Intent,
} from "@/lib/enquiry";
import type { Content } from "@/lib/schema";
import { CountryCode, detectCountry, dialFor } from "./CountryCode";
import { ENQUIRY_EVENT, type Pick } from "./links";

type Step = "preferences" | "contact" | "sent";

const noop = () => () => {};
const siteKey = process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY ?? "";

export function EnquiryForm({
  area,
  options,
  preset = null,
  initialIntent = "rent",
}: {
  area: string;
  options: Content["form"];
  preset?: Pick | null;
  initialIntent?: Intent;
}) {
  const ready = useSyncExternalStore(noop, () => true, () => false);

  const [step, setStep] = useState<Step>("preferences");
  const [category, setCategory] = useState<Category>("residential");
  const [intent, setIntent] = useState<Intent>(initialIntent);
  const [units, setUnits] = useState({ residential: options.bedrooms[0], commercial: options.commercialTypes[0] });
  // Each budget list keeps its own choice, so switching back and forth does not lose one.
  const [budgets, setBudgets] = useState<Record<string, string>>({
    "residential-rent": options.rentBudgets[0],
    "residential-buy": options.buyBudgets[0],
    "commercial-rent": options.commercialRentBudgets[0],
    "commercial-buy": options.commercialBuyBudgets[0],
  });
  const [pick, setPick] = useState<Pick | null>(preset);
  const [contact, setContact] = useState({ name: "", phone: "", email: "", message: "" });
  const [country, setCountry] = useState(defaultCountry);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [problem, setProblem] = useState("");
  const [sending, setSending] = useState(false);

  const heading = useRef<HTMLHeadingElement>(null);
  const recaptcha = useRef<ReCAPTCHA>(null);
  const once = useRef({ started: false, stepOne: false, inFlight: false, focusStep: false, countryChosen: false });

  const key = `${category}-${intent}`;
  const budgetOptions = {
    "residential-rent": options.rentBudgets,
    "residential-buy": options.buyBudgets,
    "commercial-rent": options.commercialRentBudgets,
    "commercial-buy": options.commercialBuyBudgets,
  }[key]!;
  const unitOptions = category === "residential" ? options.bedrooms : options.commercialTypes;
  const categoryLabel = category === "residential" ? "Residential" : "Commercial";

  // The dialling code starts as the visitor's own country, unless they have already picked one.
  useEffect(() => {
    detectCountry().then((found) => {
      if (found && !once.current.countryChosen) setCountry(found);
    });
  }, []);

  useEffect(() => {
    const open = (event: Event) => {
      const chosen = (event as CustomEvent<Pick | null>).detail;
      if (chosen) setPick(chosen);
      // After a sent enquiry, any call to action starts a fresh one. Contact details are kept.
      setStep((current) => (current === "sent" ? "preferences" : current));
      window.setTimeout(() => heading.current?.focus({ preventScroll: true }), 0);
    };
    window.addEventListener(ENQUIRY_EVENT, open);
    return () => window.removeEventListener(ENQUIRY_EVENT, open);
  }, []);

  useEffect(() => {
    if (!once.current.focusStep) return;
    once.current.focusStep = false;
    heading.current?.focus();
  }, [step]);

  function go(next: Step) {
    once.current.focusStep = true;
    setProblem("");
    setStep(next);
  }

  function started(current: Intent = intent) {
    if (once.current.started) return;
    once.current.started = true;
    track("form_start", { intent: current });
  }

  function focusFirst(found: FieldErrors) {
    const first = (["name", "phone", "email", "message"] as const).find((f) => found[f]);
    if (first) document.getElementById(`enquiry-${first}`)?.focus();
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (step === "preferences") {
      started();
      if (!once.current.stepOne) {
        once.current.stepOne = true;
        track("form_step_complete", { step: 1, intent });
      }
      go("contact");
      return;
    }
    if (once.current.inFlight) return;

    const phone = fullPhone(dialFor(country), contact.phone);
    const found = validateContact({ ...contact, phone });
    setErrors(found);
    setProblem("");
    if (Object.keys(found).length) {
      focusFirst(found);
      return;
    }

    const recaptchaToken = recaptcha.current?.getValue();
    if (!recaptchaToken) {
      setProblem("Please complete the reCAPTCHA verification.");
      return;
    }

    once.current.inFlight = true;
    setSending(true);
    try {
      const response = await fetch("/contact.php", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: AbortSignal.timeout(30_000),
        body: JSON.stringify({
          category,
          intent,
          unit: units[category],
          budget: budgets[key],
          building: pick?.name ?? "",
          buildingKind: pick?.kind ?? "",
          name: contact.name,
          phone,
          country,
          email: contact.email,
          message: contact.message,
          sourcePage: location.pathname + location.search,
          recaptchaToken,
        }),
      });
      const result = (await response.json().catch(() => null)) as { success?: boolean; message?: string; errors?: FieldErrors } | null;
      if (response.ok && result?.success) {
        track("form_step_complete", { step: 2, intent });
        track("enquiry_submitted", { intent });
        once.current.stepOne = false;
        once.current.started = false;
        go("sent");
        return;
      }
      // Each verification works once.
      recaptcha.current?.reset();
      setErrors(result?.errors ?? {});
      setProblem(result?.message ?? "We couldn't send your request just now. Your details are still here, so please try again.");
    } catch {
      recaptcha.current?.reset();
      setProblem("We couldn't reach our server. Check your connection and try again. Your details are still here.");
    } finally {
      once.current.inFlight = false;
      setSending(false);
    }
  }

  const card = "rounded-3xl bg-card p-5 shadow-card sm:p-8";

  if (step === "sent")
    return (
      <div className={card}>
        <svg aria-hidden width="52" height="52" viewBox="0 0 52 52" fill="none" className="mb-5">
          <circle cx="26" cy="26" r="26" className="fill-action" />
          <path d="m16 27 7 7 13-15" className="stroke-on-action" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <h2 ref={heading} tabIndex={-1} className="title-md">
          Thanks. We’ve received your request.
        </h2>
        <p className="lead mt-3">One of our agents will contact you to discuss your property requirements.</p>
      </div>
    );

  return (
    // method="post" keeps details out of the URL if the page is submitted before scripts load.
    <form method="post" action="/contact.php" noValidate onSubmit={submit} className={`@container ${card}`} aria-label="Property enquiry">
      <ol className="flex items-center gap-2.5 text-[0.9375rem] sm:gap-4 sm:text-base">
        <StepMark number={1} label="Preferences" active={step === "preferences"} done={step === "contact"} />
        <li aria-hidden className={`h-0.5 flex-1 rounded ${step === "contact" ? "bg-action" : "bg-line"}`} />
        <StepMark number={2} label="Contact details" active={step === "contact"} done={false} />
      </ol>

      <h2 ref={heading} tabIndex={-1} className="sr-only">
        {step === "preferences" ? "Step 1 of 2: Preferences" : "Step 2 of 2: Contact details"}
      </h2>

      {step === "preferences" ? (
        <div onChange={() => started()}>
          <div className="mt-5 border-y border-line py-2.5">
            <p>
              Area: <strong className="font-semibold text-ink">{area}</strong>
            </p>
            {pick && (
              <p className="flex flex-wrap items-center gap-x-4">
                <span>
                  {pick.kind}: <strong className="font-semibold text-ink">{pick.name}</strong>
                </span>
                <button type="button" className="text-link min-h-9" onClick={() => setPick(null)}>
                  Remove<span className="sr-only"> {pick.name}</span>
                </button>
              </p>
            )}
          </div>
          <Switch
            legend="Property type"
            name="category"
            value={category}
            options={[
              ["residential", "Residential"],
              ["commercial", "Commercial"],
            ]}
            onChange={(v) => {
              started();
              setCategory(v);
            }}
          />
          <Switch
            legend="Rent or buy"
            name="intent"
            value={intent}
            options={[
              ["rent", "Rent"],
              ["buy", "Buy"],
            ]}
            onChange={(v) => {
              started(v);
              setIntent(v);
            }}
          />
          <div className="mt-5 grid gap-4 @md:grid-cols-2 @md:gap-5">
            <Select
              label={unitLabel(category)}
              id="enquiry-unit"
              value={units[category]}
              options={unitOptions}
              onChange={(value) => setUnits((u) => ({ ...u, [category]: value }))}
            />
            <Select
              label={budgetLabel(intent)}
              id="enquiry-budget"
              value={budgets[key]}
              options={budgetOptions}
              onChange={(value) => setBudgets((b) => ({ ...b, [key]: value }))}
            />
          </div>
          <button type="submit" disabled={!ready} className="btn btn-primary mt-6 min-h-13 w-full text-lg">
            Continue
          </button>
        </div>
      ) : (
        <>
          <div className="mt-5 flex items-start justify-between gap-4 rounded-xl bg-tint px-4 py-3 leading-snug">
            <p>
              <strong className="font-semibold text-ink">
                {categoryLabel}, {intent === "rent" ? "rent" : "buy"}
              </strong>{" "}
              in {area}
              {pick && <>, {pick.name}</>}
              <br />
              {unitLabel(category)}: {units[category]}. {budgetLabel(intent)}: {budgets[key]}
            </p>
            <button type="button" className="text-link -my-2 min-h-11 shrink-0" disabled={sending} onClick={() => go("preferences")}>
              Edit<span className="sr-only"> preferences</span>
            </button>
          </div>
          <div className="mt-5 grid gap-4 sm:grid-cols-2 sm:gap-x-5">
            <div className="sm:col-span-2">
              <Field id="enquiry-name" label="Name" error={errors.name}>
                {(a11y) => (
                  <input
                    {...a11y}
                    className="control"
                    name="name"
                    autoComplete="name"
                    required
                    value={contact.name}
                    onChange={(e) => setContact({ ...contact, name: e.target.value })}
                  />
                )}
              </Field>
            </div>
            <p id="enquiry-method" className="-mb-2 text-[0.9375rem] sm:col-span-2">
              Give us a number, an email address, or both.
            </p>
            <div className="sm:col-span-2">
              <Field id="enquiry-phone" label="Mobile or WhatsApp" error={errors.phone} hint="enquiry-method">
                {(a11y) => (
                  <div className="flex">
                    <CountryCode
                      value={country}
                      invalid={Boolean(errors.phone)}
                      onChange={(iso) => {
                        once.current.countryChosen = true;
                        setCountry(iso);
                      }}
                    />
                    <input
                      {...a11y}
                      className="control min-w-0 flex-1 rounded-l-none"
                      name="phone"
                      type="tel"
                      autoComplete="tel-national"
                      inputMode="tel"
                      placeholder="50 123 4567"
                      value={contact.phone}
                      onChange={(e) => setContact({ ...contact, phone: e.target.value })}
                    />
                  </div>
                )}
              </Field>
            </div>
            <div className="sm:col-span-2">
              <Field id="enquiry-email" label="Email" error={errors.email} hint="enquiry-method">
                {(a11y) => (
                  <input
                    {...a11y}
                    className="control"
                    name="email"
                    type="email"
                    autoComplete="email"
                    value={contact.email}
                    onChange={(e) => setContact({ ...contact, email: e.target.value })}
                  />
                )}
              </Field>
            </div>
            <div className="sm:col-span-2">
              <Field id="enquiry-message" label="Additional information" optional error={errors.message} hint="enquiry-message-hint">
                {(a11y) => (
                  <textarea
                    {...a11y}
                    className="control min-h-28 resize-y"
                    name="message"
                    rows={3}
                    maxLength={MESSAGE_MAX}
                    value={contact.message}
                    onChange={(e) => setContact({ ...contact, message: e.target.value })}
                  />
                )}
              </Field>
              <p id="enquiry-message-hint" className="mt-1.5 flex justify-between gap-4 text-sm">
                <span>Move-in date, view, floor, parking or anything else that matters to you.</span>
                <span className="shrink-0 tabular-nums" aria-hidden>
                  {contact.message.length}/{MESSAGE_MAX}
                </span>
              </p>
            </div>
          </div>
          {siteKey && (
            <div className="mt-5 min-h-[78px]">
              <ReCAPTCHA
                ref={recaptcha}
                sitekey={siteKey}
                theme={document.documentElement.dataset.theme === "dark" ? "dark" : "light"}
                size={window.matchMedia("(max-width: 383px)").matches ? "compact" : "normal"}
                onChange={() => setProblem("")}
              />
            </div>
          )}
          <div role="alert">
            {problem && <p className="mt-4 rounded-xl border border-danger px-4 py-3 text-danger">{problem}</p>}
          </div>
          <button type="submit" disabled={sending} className="btn btn-primary mt-6 min-h-13 w-full text-lg">
            {sending ? "Sending your request…" : problem ? "Try again" : "Request Property Options"}
          </button>
        </>
      )}

      <p className="mt-4 text-sm">
        An agent will contact you about your request. Read our{" "}
        <Link href="/privacy/" target="_blank" prefetch={false} className="text-link">
          privacy notice<span className="sr-only"> (opens in a new tab)</span>
        </Link>
        .
      </p>
      <noscript>
        <p className="mt-3 text-sm font-semibold text-ink">This form needs JavaScript. Please turn it on to send your enquiry.</p>
      </noscript>
    </form>
  );
}

function Switch<T extends string>(props: {
  legend: string;
  name: string;
  value: T;
  options: [T, string][];
  onChange: (value: T) => void;
}) {
  return (
    <fieldset className="mt-5">
      <legend className="sr-only">{props.legend}</legend>
      <div className="grid grid-cols-2 gap-1 rounded-xl bg-tint p-1">
        {props.options.map(([value, label]) => (
          <label
            key={value}
            className="flex min-h-11 cursor-pointer items-center justify-center rounded-lg font-semibold text-ink transition-colors has-checked:bg-action has-checked:text-on-action has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-action"
          >
            <input
              type="radio"
              name={props.name}
              value={value}
              className="sr-only"
              checked={props.value === value}
              onChange={() => props.onChange(value)}
            />
            {label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

function StepMark({ number, label, active, done }: { number: number; label: string; active: boolean; done: boolean }) {
  return (
    <li aria-current={active ? "step" : undefined} className={`flex items-center gap-2.5 ${active || done ? "font-semibold text-ink" : ""}`}>
      <span
        aria-hidden
        className={`grid size-8 shrink-0 place-items-center rounded-full text-[0.9375rem] font-semibold ${active || done ? "bg-action text-on-action" : "bg-tint text-ink"}`}
      >
        {done ? "✓" : number}
      </span>
      {label}
      {done && <span className="sr-only"> (completed)</span>}
    </li>
  );
}

function Select(props: { label: string; id: string; value: string; options: string[]; onChange: (value: string) => void }) {
  return (
    <div>
      <label htmlFor={props.id} className="font-semibold text-ink">
        {props.label}
      </label>
      <select id={props.id} className="control control-select mt-1.5" value={props.value} onChange={(e) => props.onChange(e.target.value)}>
        {props.options.map((o) => (
          <option key={o}>{o}</option>
        ))}
      </select>
    </div>
  );
}

function Field(props: {
  id: string;
  label: string;
  optional?: boolean;
  error?: string;
  hint?: string;
  children: (a11y: { id: string; "aria-invalid": boolean; "aria-describedby": string | undefined }) => ReactNode;
}) {
  const errorId = `${props.id}-error`;
  const describedBy = [props.error && errorId, props.hint].filter(Boolean).join(" ") || undefined;
  return (
    <div>
      <label id={`${props.id}-label`} htmlFor={props.id} className="mb-1.5 block font-semibold text-ink">
        {props.label}
        {props.optional && <span className="font-normal text-body"> (optional)</span>}
      </label>
      {props.children({ id: props.id, "aria-invalid": Boolean(props.error), "aria-describedby": describedBy })}
      {props.error && (
        <p id={errorId} className="mt-1.5 text-sm leading-snug text-danger">
          {props.error}
        </p>
      )}
    </div>
  );
}
