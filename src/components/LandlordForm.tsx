"use client";

import Link from "next/link";
import ReCAPTCHA from "react-google-recaptcha";
import { useEffect, useRef, useState, useSyncExternalStore, type FormEvent } from "react";
import { track } from "@/lib/analytics";
import { defaultCountry } from "@/lib/countries";
import {
  FURNISHING,
  fullPhone,
  MESSAGE_MAX,
  OCCUPANCY,
  OTHER_BUILDING,
  priceLabel,
  RELATIONSHIP,
  unitLabel,
  validateContact,
  validateProperty,
  type Category,
  type FieldErrors,
  type Listing,
  type PropertyErrors,
} from "@/lib/enquiry";
import type { Content } from "@/lib/schema";
import { CountryCode, detectCountry, dialFor } from "./CountryCode";
import { Field, Select, StepMark, Switch } from "./FormParts";

type Step = "property" | "contact" | "sent";
export type TowerOption = { name: string; slug: string; district: string };

const noop = () => () => {};
const siteKey = process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY ?? "";

/** Landlords register a property to rent out or sell. Sent to the same contact.php as enquiries. */
export function LandlordForm({ area, options, towers }: { area: string; options: Content["form"]; towers: TowerOption[] }) {
  const ready = useSyncExternalStore(noop, () => true, () => false);
  const bedrooms = options.bedrooms.filter((o) => o !== "Any");
  const commercialTypes = options.commercialTypes.filter((o) => o !== "Any");

  const [step, setStep] = useState<Step>("property");
  const [listing, setListing] = useState<Listing>("rent");
  const [category, setCategory] = useState<Category>("residential");
  // A link from a tower page (/landlords/?building=sun-tower) starts with that tower chosen.
  const presetSlug = useSyncExternalStore(noop, () => new URLSearchParams(location.search).get("building") ?? "", () => "");
  const [picked, setBuilding] = useState("");
  const building = picked || (towers.find((t) => t.slug === presetSlug)?.name ?? "");
  const [otherBuilding, setOtherBuilding] = useState("");
  const [units, setUnits] = useState({ residential: bedrooms[1] ?? bedrooms[0], commercial: commercialTypes[0] });
  const [size, setSize] = useState("");
  const [price, setPrice] = useState("");
  const [occupancy, setOccupancy] = useState(OCCUPANCY[0]);
  const [furnishing, setFurnishing] = useState(FURNISHING[0]);
  const [relationship, setRelationship] = useState(RELATIONSHIP[0]);
  const [contact, setContact] = useState({ name: "", phone: "", email: "", message: "" });
  const [country, setCountry] = useState(defaultCountry);
  const [propertyErrors, setPropertyErrors] = useState<PropertyErrors>({});
  const [errors, setErrors] = useState<FieldErrors>({});
  const [problem, setProblem] = useState("");
  const [sending, setSending] = useState(false);

  const heading = useRef<HTMLHeadingElement>(null);
  const recaptcha = useRef<ReCAPTCHA>(null);
  const once = useRef({ started: false, inFlight: false, focusStep: false, countryChosen: false });

  const buildingName = building === OTHER_BUILDING ? otherBuilding.trim() : building;
  const districts = [...new Set(towers.map((t) => t.district))];

  useEffect(() => {
    detectCountry().then((found) => {
      if (found && !once.current.countryChosen) setCountry(found);
    });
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

  function started(current: Listing = listing) {
    if (once.current.started) return;
    once.current.started = true;
    track("landlord_form_start", { listing: current });
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (step === "property") {
      started();
      const found = validateProperty({ building: buildingName, size, price });
      if (!building) found.building = "Choose the building, or choose Other building and type its name.";
      setPropertyErrors(found);
      if (Object.keys(found).length) {
        const first = (["building", "size", "price"] as const).find((f) => found[f]);
        const id = first === "building" && building === OTHER_BUILDING ? "landlord-other-building" : `landlord-${first}`;
        document.getElementById(id)?.focus();
        return;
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
      const first = (["name", "phone", "email", "message"] as const).find((f) => found[f]);
      if (first) document.getElementById(`landlord-${first}`)?.focus();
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
          formType: "landlord",
          listing,
          category,
          building: buildingName,
          unit: units[category],
          size: size.replace(/[,\s]/g, ""),
          price,
          occupancy,
          furnishing: category === "residential" ? furnishing : "",
          relationship,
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
        track("landlord_submitted", { listing });
        once.current.started = false;
        go("sent");
        return;
      }
      recaptcha.current?.reset();
      setErrors(result?.errors ?? {});
      setProblem(result?.message ?? "We couldn't send your details just now. They are still here, so please try again.");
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
          Thanks. We’ve received your property details.
        </h2>
        <p className="lead mt-3">
          One of our agents will contact you to talk through {listing === "rent" ? "renting out" : "selling"} {buildingName ? `your property in ${buildingName}` : "your property"}.
        </p>
        <button
          type="button"
          className="text-link mt-4 min-h-11"
          onClick={() => {
            setBuilding("");
            setOtherBuilding("");
            setSize("");
            setPrice("");
            setContact((c) => ({ ...c, message: "" }));
            go("property");
          }}
        >
          Register another property
        </button>
      </div>
    );

  return (
    <form method="post" action="/contact.php" noValidate onSubmit={submit} className={`@container ${card}`} aria-label="Landlord registration">
      <ol className="flex items-center gap-2.5 text-[0.9375rem] sm:gap-4 sm:text-base">
        <StepMark number={1} label="Your property" active={step === "property"} done={step === "contact"} />
        <li aria-hidden className={`h-0.5 min-w-4 flex-1 rounded ${step === "contact" ? "bg-action" : "bg-line"}`} />
        <StepMark number={2} label="Contact details" active={step === "contact"} done={false} />
      </ol>

      <h2 ref={heading} tabIndex={-1} className="sr-only">
        {step === "property" ? "Step 1 of 2: Your property" : "Step 2 of 2: Contact details"}
      </h2>

      {step === "property" ? (
        <div onChange={() => started()}>
          <Switch
            legend="What would you like to do?"
            name="listing"
            value={listing}
            options={[
              ["rent", "Rent out"],
              ["sell", "Sell"],
            ]}
            onChange={(v) => {
              started(v);
              setListing(v);
            }}
          />
          <Switch
            legend="Property type"
            name="category"
            value={category}
            options={[
              ["residential", "Residential"],
              ["commercial", "Commercial"],
            ]}
            onChange={setCategory}
          />

          <div className="mt-5 grid grid-cols-[minmax(0,1fr)] gap-4 @md:grid-cols-2 @md:gap-5">
            <div className="@md:col-span-2">
              <Field id="landlord-building" label={`Building on ${area}`} error={building === OTHER_BUILDING ? undefined : propertyErrors.building}>
                {(a11y) => (
                  <select {...a11y} className="control control-select" value={building} onChange={(e) => setBuilding(e.target.value)}>
                    <option value="" disabled>
                      Choose a building
                    </option>
                    {districts.map((d) => (
                      <optgroup key={d} label={d}>
                        {towers
                          .filter((t) => t.district === d)
                          .map((t) => (
                            <option key={t.slug}>{t.name}</option>
                          ))}
                      </optgroup>
                    ))}
                    <option value={OTHER_BUILDING}>Other building (type the name)</option>
                  </select>
                )}
              </Field>
            </div>
            {building === OTHER_BUILDING && (
              <div className="@md:col-span-2">
                <Field id="landlord-other-building" label="Building name" error={propertyErrors.building}>
                  {(a11y) => (
                    <input
                      {...a11y}
                      className="control"
                      maxLength={100}
                      value={otherBuilding}
                      onChange={(e) => setOtherBuilding(e.target.value)}
                    />
                  )}
                </Field>
              </div>
            )}
            <Select
              label={unitLabel(category)}
              id="landlord-unit"
              value={units[category]}
              options={category === "residential" ? bedrooms : commercialTypes}
              onChange={(value) => setUnits((u) => ({ ...u, [category]: value }))}
            />
            <Field id="landlord-size" label="Size (sq ft)" optional error={propertyErrors.size}>
              {(a11y) => (
                <input {...a11y} className="control" inputMode="numeric" placeholder="1250" value={size} onChange={(e) => setSize(e.target.value)} />
              )}
            </Field>
            <Select label="Current status" id="landlord-occupancy" value={occupancy} options={OCCUPANCY} onChange={setOccupancy} />
            {category === "residential" && (
              <Select label="Furnishing" id="landlord-furnishing" value={furnishing} options={FURNISHING} onChange={setFurnishing} />
            )}
            <div className="@md:col-span-2">
              <Field id="landlord-price" label={priceLabel(listing)} optional error={propertyErrors.price} hint="landlord-price-hint">
                {(a11y) => (
                  <input
                    {...a11y}
                    className="control"
                    maxLength={60}
                    placeholder={listing === "rent" ? "120,000" : "1,850,000"}
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                  />
                )}
              </Field>
              <p id="landlord-price-hint" className="mt-1.5 text-sm">
                Not sure? Leave it blank.
              </p>
            </div>
          </div>
          <button type="submit" disabled={!ready} className="btn btn-primary mt-6 min-h-13 w-full text-lg">
            Continue
          </button>
        </div>
      ) : (
        <>
          {/* Each detail on its own short line, so nothing breaks mid-phrase on a phone. */}
          <div className="mt-5 rounded-xl bg-tint px-4 py-3 leading-snug">
            <div className="flex items-center justify-between gap-4">
              <strong className="truncate font-semibold text-ink">
                {category === "residential" ? "Residential" : "Commercial"} · {listing === "rent" ? "Rent out" : "Sell"}
              </strong>
              <button type="button" className="text-link -my-2 min-h-11 shrink-0" disabled={sending} onClick={() => go("property")}>
                Edit<span className="sr-only"> property details</span>
              </button>
            </div>
            <ul className="text-[0.9375rem] [&>li]:truncate">
              <li>{buildingName}</li>
              <li>{units[category]}</li>
              <li>{category === "residential" ? `${occupancy} · ${furnishing}` : occupancy}</li>
              {size && <li>{Number(size.replace(/[,\s]/g, "")).toLocaleString("en")} sq ft</li>}
              {price && <li>AED {price}</li>}
            </ul>
          </div>
          <div className="mt-5 grid grid-cols-[minmax(0,1fr)] gap-4 sm:grid-cols-2 sm:gap-x-5">
            <div className="sm:col-span-2">
              <Field id="landlord-name" label="Name" error={errors.name}>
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
            <div className="sm:col-span-2">
              <Select label="Your role" id="landlord-relationship" value={relationship} options={RELATIONSHIP} onChange={setRelationship} />
            </div>
            <p id="landlord-method" className="-mb-2 text-[0.9375rem] sm:col-span-2 truncate">
              A phone number, an email, or both.
            </p>
            <div className="sm:col-span-2">
              <Field id="landlord-phone" label="Mobile or WhatsApp" error={errors.phone} hint="landlord-method">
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
              <Field id="landlord-email" label="Email" error={errors.email} hint="landlord-method">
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
              <Field id="landlord-message" label="Additional information" optional error={errors.message} hint="landlord-message-hint">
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
              <p id="landlord-message-hint" className="mt-1.5 flex justify-between gap-3 text-sm [&>span:first-child]:min-w-0 [&>span:first-child]:truncate">
                {/* The count only appears near the limit, so the hint keeps the whole line. */}
                {contact.message.length > MESSAGE_MAX - 200 ? (
                  <span className="tabular-nums">
                    {contact.message.length} of {MESSAGE_MAX} characters
                  </span>
                ) : (
                  <span>Unit number, floor, view or parking.</span>
                )}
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
          <div role="alert">{problem && <p className="mt-4 rounded-xl border border-danger px-4 py-3 text-danger">{problem}</p>}</div>
          <button type="submit" disabled={sending} className="btn btn-primary mt-6 min-h-13 w-full whitespace-nowrap px-4 text-base @sm:text-lg">
            {sending ? "Sending your details…" : problem ? "Try again" : "Register My Property"}
          </button>
        </>
      )}

      <p className="mt-4 text-center text-sm">
        Read our{" "}
        <Link href="/privacy/" target="_blank" prefetch={false} className="text-link">
          privacy notice<span className="sr-only"> (opens in a new tab)</span>
        </Link>
        .
      </p>
      <noscript>
        <p className="mt-3 text-sm font-semibold text-ink">This form needs JavaScript. Please turn it on to register your property.</p>
      </noscript>
    </form>
  );
}
