import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { ArrowLeft, ArrowRight, Check, MessageCircle } from "lucide-react";
import { track } from "@vercel/analytics";
import { usePlanConfig } from "../hooks/usePlanConfig";
import { visits } from "../lib/quote";
import { PHONE_DISPLAY, PHONE_HREF, SERVICE_OPTIONS, SMS_NUMBER } from "../lib/site";

const LAWN = "Regular lawn care";
const NOT_SURE = "Not sure yet";

interface Fields {
  services: string[];
  frequency: string;
  address: string;
  details: string;
  name: string;
  phone: string;
  email: string;
  contactBy: "text" | "call";
}

type Errors = Partial<Record<"services" | "address" | "name" | "phone" | "email", string>>;

const digits = (value: string) => value.replace(/\D/g, "").replace(/^1(?=\d{10}$)/, "");

function smsHref(fields: Fields) {
  const separator =
    typeof navigator !== "undefined" && /iPad|iPhone|iPod/.test(navigator.userAgent) ? "&" : "?";
  const lines = [
    `Hi EDH Landscaping, this is ${fields.name || "a new customer"}.`,
    `I need: ${fields.services.join(", ") || "yard work"}.`,
    fields.services.includes(LAWN) && fields.frequency ? `How often: ${fields.frequency}.` : "",
    fields.address ? `Address: ${fields.address}.` : "",
    fields.details,
  ].filter(Boolean);
  return `sms:${SMS_NUMBER}${separator}body=${encodeURIComponent(lines.join(" "))}`;
}

interface Props {
  /** Service ticked when the page opens. */
  service?: string;
  heading?: string;
  addressHint?: string;
}

export function RequestForm({
  service,
  heading = "Request a quote",
  addressHint = "Street address and town",
}: Props) {
  const id = useId();
  const { config } = usePlanConfig();
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "failed">("idle");
  const [errors, setErrors] = useState<Errors>({});
  const [website, setWebsite] = useState("");
  const [fields, setFields] = useState<Fields>({
    services: service ? [service] : [],
    frequency: "",
    address: "",
    details: "",
    name: "",
    phone: "",
    email: "",
    contactBy: "text",
  });
  const panel = useRef<HTMLDivElement>(null);
  const moved = useRef(false);

  // Move focus to the new step or result so keyboard and screen reader users follow along.
  useEffect(() => {
    if (!moved.current) return;
    panel.current?.querySelector<HTMLElement>("[data-focus]")?.focus();
  }, [step, status]);

  // Plan cards elsewhere on the page can fill in the form.
  useEffect(() => {
    const pick = (event: Event) => {
      const frequency = (event as CustomEvent<string>).detail;
      setStep(1);
      setFields((current) => ({
        ...current,
        frequency,
        services: current.services.includes(LAWN) ? current.services : [LAWN, ...current.services],
      }));
    };
    window.addEventListener("edh:plan", pick);
    return () => window.removeEventListener("edh:plan", pick);
  }, []);

  const set = <K extends keyof Fields>(key: K, value: Fields[K]) => {
    setFields((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: undefined }));
  };

  const toggle = (name: string) =>
    set(
      "services",
      fields.services.includes(name)
        ? fields.services.filter((item) => item !== name)
        : [...fields.services, name],
    );

  function showErrors(next: Errors) {
    setErrors(next);
    const first = Object.keys(next)[0];
    if (first) {
      window.setTimeout(
        () => panel.current?.querySelector<HTMLElement>(`[data-field="${first}"]`)?.focus(),
        0,
      );
    }
    return Boolean(first);
  }

  function next() {
    const found: Errors = {};
    if (step === 1 && fields.services.length === 0) found.services = "Pick at least one job.";
    if (step === 2 && fields.address.trim().length < 5) {
      found.address = "Enter the address of the yard.";
    }
    if (showErrors(found)) return;
    moved.current = true;
    setStep(step === 1 ? 2 : 3);
    track(`Request step ${step + 1}`);
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (step !== 3) return next();
    const found: Errors = {};
    if (fields.name.trim().length < 2) found.name = "Enter your name.";
    if (digits(fields.phone).length !== 10) found.phone = "Enter a 10-digit phone number.";
    if (fields.email && !/^\S+@\S+\.\S+$/.test(fields.email)) {
      found.email = "Check the email address.";
    }
    if (showErrors(found)) return;
    moved.current = true;
    setStatus("sending");
    try {
      const response = await fetch("/api/requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...fields, website, page: window.location.pathname }),
      });
      if (!response.ok) throw new Error(String(response.status));
      setStatus("sent");
      track("Request sent", { page: window.location.pathname });
    } catch {
      setStatus("failed");
      track("Request failed");
    }
  }

  if (status === "sent") {
    return (
      <div className="rq" ref={panel}>
        <span className="rq-done" aria-hidden="true">
          <Check size={26} strokeWidth={3} />
        </span>
        <h2 tabIndex={-1} data-focus>
          Request sent
        </h2>
        <p className="rq-lead">
          Thanks, {fields.name.trim().split(" ")[0]}. We'll {fields.contactBy} you at {fields.phone}{" "}
          about {fields.address}.
        </p>
        <p className="rq-lead">Have photos of the yard? Text them and we can price it faster.</p>
        <a className="btn btn-go" href={smsHref(fields)}>
          <MessageCircle size={19} aria-hidden="true" /> Text us photos
        </a>
      </div>
    );
  }

  const error = (key: keyof Errors) =>
    errors[key] ? (
      <p className="rq-error" id={`${id}-${key}-error`}>
        {errors[key]}
      </p>
    ) : null;
  const describe = (key: keyof Errors) => (errors[key] ? `${id}-${key}-error` : undefined);
  const wantsLawn = fields.services.includes(LAWN);
  const back = (
    <button
      type="button"
      className="btn btn-quiet"
      onClick={() => {
        moved.current = true;
        setStatus("idle");
        setStep(step === 3 ? 2 : 1);
      }}
    >
      <ArrowLeft size={18} aria-hidden="true" /> Back
    </button>
  );

  return (
    <div className="rq" ref={panel}>
      <form onSubmit={submit} noValidate aria-label={heading}>
        <div className="rq-top">
          <h2 tabIndex={-1} data-focus={step === 1 ? "" : undefined}>
            {[heading, "Where's the yard?", "How do we reach you?"][step - 1]}
          </h2>
          <span>{step} of 3</span>
        </div>

        {step === 1 && (
          <>
            <fieldset aria-describedby={describe("services")}>
              <legend>What do you need?</legend>
              <div className="rq-chips rq-jobs">
                {SERVICE_OPTIONS.map((name, index) => (
                  <label key={name} className="rq-chip">
                    <input
                      type="checkbox"
                      checked={fields.services.includes(name)}
                      onChange={() => toggle(name)}
                      data-field={index === 0 ? "services" : undefined}
                    />
                    <span>{name}</span>
                  </label>
                ))}
              </div>
              {error("services")}
            </fieldset>

            {wantsLawn && (
              <fieldset>
                <legend>How often?</legend>
                <div className="rq-chips">
                  {[...config.frequencies.map((f) => ({ label: f.label, note: visits(f), price: f.price })), {
                    label: NOT_SURE,
                    note: "",
                    price: 0,
                  }].map(({ label, note, price }) => (
                    <label key={label} className="rq-chip">
                      <input
                        type="radio"
                        name={`${id}-frequency`}
                        checked={fields.frequency === label}
                        onChange={() => set("frequency", label)}
                      />
                      <span>
                        {label}
                        {note}
                        {price ? <small> from ${price}/mo</small> : null}
                      </span>
                    </label>
                  ))}
                </div>
              </fieldset>
            )}

            <button type="submit" className="btn btn-go">
              Next <ArrowRight size={19} aria-hidden="true" />
            </button>
          </>
        )}

        {step === 2 && (
          <>
            <div className="rq-field">
              <label htmlFor={`${id}-address`}>Address</label>
              <input
                id={`${id}-address`}
                data-field="address"
                data-focus=""
                value={fields.address}
                onChange={(event) => set("address", event.target.value)}
                autoComplete="street-address"
                placeholder={addressHint}
                maxLength={200}
                aria-invalid={Boolean(errors.address)}
                aria-describedby={describe("address")}
              />
              {error("address")}
            </div>

            <div className="rq-field">
              <label htmlFor={`${id}-details`}>
                Anything we should know? <small>Optional</small>
              </label>
              <textarea
                id={`${id}-details`}
                rows={2}
                value={fields.details}
                onChange={(event) => set("details", event.target.value)}
                placeholder="Yard size, slopes, dogs, when you need it"
                maxLength={1500}
              />
            </div>

            <div className="rq-actions">
              {back}
              <button type="submit" className="btn btn-go">
                Next <ArrowRight size={19} aria-hidden="true" />
              </button>
            </div>
          </>
        )}

        {step === 3 && (
          <>
            <div className="rq-field">
              <label htmlFor={`${id}-name`}>Name</label>
              <input
                id={`${id}-name`}
                data-field="name"
                data-focus=""
                value={fields.name}
                onChange={(event) => set("name", event.target.value)}
                autoComplete="name"
                maxLength={100}
                aria-invalid={Boolean(errors.name)}
                aria-describedby={describe("name")}
              />
              {error("name")}
            </div>
            <div className="rq-field">
              <label htmlFor={`${id}-phone`}>Phone</label>
              <input
                id={`${id}-phone`}
                data-field="phone"
                type="tel"
                inputMode="tel"
                value={fields.phone}
                onChange={(event) => set("phone", event.target.value)}
                autoComplete="tel"
                maxLength={30}
                aria-invalid={Boolean(errors.phone)}
                aria-describedby={describe("phone")}
              />
              {error("phone")}
            </div>
            <div className="rq-field">
              <label htmlFor={`${id}-email`}>
                Email <small>Optional</small>
              </label>
              <input
                id={`${id}-email`}
                data-field="email"
                type="email"
                value={fields.email}
                onChange={(event) => set("email", event.target.value)}
                autoComplete="email"
                maxLength={200}
                aria-invalid={Boolean(errors.email)}
                aria-describedby={describe("email")}
              />
              {error("email")}
            </div>
            <fieldset>
              <legend>Best way to reach you</legend>
              <div className="rq-chips">
                {(["text", "call"] as const).map((way) => (
                  <label key={way} className="rq-chip">
                    <input
                      type="radio"
                      name={`${id}-contact`}
                      checked={fields.contactBy === way}
                      onChange={() => set("contactBy", way)}
                    />
                    <span>{way === "text" ? "Text" : "Call"}</span>
                  </label>
                ))}
              </div>
            </fieldset>

            <div className="rq-trap" aria-hidden="true">
              <label>
                Leave this empty
                <input
                  tabIndex={-1}
                  autoComplete="off"
                  value={website}
                  onChange={(event) => setWebsite(event.target.value)}
                />
              </label>
            </div>

            {status === "failed" && (
              <div className="rq-failed" role="alert">
                <p>
                  Your request didn't go through. Text it to us instead, and everything you typed
                  comes along.
                </p>
                <a href={smsHref(fields)}>Text it now</a>
              </div>
            )}

            <div className="rq-actions">
              {back}
              <button type="submit" className="btn btn-go" disabled={status === "sending"}>
                {status === "sending" ? "Sending…" : status === "failed" ? "Try again" : "Send request"}
              </button>
            </div>
            <p className="rq-note">
              By sending this you agree that we can text or call you about your request. See our{" "}
              <a href="/privacy">privacy page</a>.
            </p>
          </>
        )}
      </form>
      {step === 1 && (
        <p className="rq-note">
          Prefer to talk? <a href={PHONE_HREF}>Call or text {PHONE_DISPLAY}</a>
        </p>
      )}
    </div>
  );
}
