import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { track } from "@vercel/analytics";
import { usePlanConfig } from "../hooks/usePlanConfig";
import { calcPrice, dollars, sizeAddon, visits } from "../lib/quote";
import { count } from "../lib/count";
import { PHONE_DISPLAY, PHONE_HREF, SERVICE_OPTIONS } from "../lib/site";
import { smsHref } from "../lib/sms";
import { YardPhoto, type Yard } from "./YardPhoto";

const LAWN = "Regular lawn care";
/** Jobs that need a few words from the customer before we can price them. */
const NEEDS_WORDS = ["Commercial or HOA property", "Something else"];

type Errors = Partial<Record<"services" | "address" | "phone", string>>;
type Lookup = { state: "looking" | "missing" } | { state: "found"; yard: Yard };

const digits = (value: string) => value.replace(/\D/g, "").replace(/^1(?=\d{10}$)/, "");

interface Props {
  /** Job picked when the page opens. */
  service?: string;
  addressLabel?: string;
  addressHint?: string;
  action?: string;
}

/**
 * One box for the address. It opens into the yard from above, a price and the shortest form that
 * works: a job is already picked, and only the phone number has to be typed.
 */
export function RequestForm({
  service,
  addressLabel = "Address of your yard",
  addressHint = "Street and town",
  action = "Get a price",
}: Props) {
  const id = useId();
  const { config } = usePlanConfig();
  const [open, setOpen] = useState(false);
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "failed">("idle");
  const [errors, setErrors] = useState<Errors>({});
  const [lookup, setLookup] = useState<Lookup>({ state: "looking" });
  const [address, setAddress] = useState("");
  const [services, setServices] = useState([service ?? LAWN]);
  const [picking, setPicking] = useState(false);
  const [plan, setPlan] = useState({ scope: 0, frequency: 0 });
  const [details, setDetails] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [website, setWebsite] = useState("");
  const box = useRef<HTMLFormElement>(null);
  const moved = useRef(false);
  const running = useRef<AbortController>(null);

  // Move focus to what just appeared, so keyboard and screen reader users follow along.
  useEffect(() => {
    if (!moved.current) return;
    box.current?.querySelector<HTMLElement>("[data-focus]")?.focus({ preventScroll: true });
    // On phones the yard and the price come first, above the heading that has the focus.
    box.current?.scrollIntoView({ block: window.innerWidth > 900 ? "nearest" : "start" });
  }, [open, status]);

  // "Get a price" anywhere on the page lands in the address box. A plan's button also picks the plan.
  useEffect(() => {
    const land = (event: MouseEvent) => {
      const link = (event.target as Element).closest<HTMLElement>('a[href="#request"]');
      if (!link) return;
      if (link.dataset.plan) {
        setPlan((current) => ({ ...current, scope: Number(link.dataset.plan) }));
        setServices((current) => (current.includes(LAWN) ? current : [LAWN, ...current]));
      }
      window.setTimeout(
        () => box.current?.querySelector<HTMLElement>("[data-focus]")?.focus({ preventScroll: true }),
        500,
      );
    };
    document.addEventListener("click", land);
    return () => {
      document.removeEventListener("click", land);
      running.current?.abort();
    };
  }, []);

  const clear = (key: keyof Errors) => setErrors((current) => ({ ...current, [key]: undefined }));

  function showErrors(found: Errors) {
    setErrors(found);
    const first = Object.keys(found)[0];
    if (first) {
      window.setTimeout(
        () => box.current?.querySelector<HTMLElement>(`[data-field="${first}"]`)?.focus(),
        0,
      );
    }
    return Boolean(first);
  }

  async function findYard() {
    running.current?.abort();
    const request = new AbortController();
    running.current = request;
    setLookup({ state: "looking" });
    try {
      const response = await fetch("/api/yard", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ address }),
        signal: request.signal,
      });
      const yard = response.ok ? (await response.json()).yard : null;
      if (request.signal.aborted) return;
      setLookup(yard ? { state: "found", yard } : { state: "missing" });
      track(yard ? "Yard found" : "Yard not found");
    } catch {
      if (!request.signal.aborted) setLookup({ state: "missing" });
    }
  }

  const walkthrough = action !== "Get a price";
  const wantsLawn = services.includes(LAWN);
  const yard = lookup.state === "found" ? lookup.yard : null;
  const sized = Boolean(yard && config.sizes?.length);
  const extra = yard ? sizeAddon(yard.lotSqFt, config.sizes) : 0;
  const priceOf = (scope: number, frequency: number) =>
    calcPrice(frequency, scope, config.frequencies, config.scopes) + extra;
  const price = wantsLawn ? priceOf(plan.scope, plan.frequency) : priceOf(0, 0);
  const chosen = `${config.scopes[plan.scope]?.label}, ${visits(config.frequencies[plan.frequency] ?? config.frequencies[0])}, ${sized ? "" : "from "}${dollars(price)}`;

  const asText = () =>
    smsHref([
      `Hi EDH Landscaping, this is ${name || "a new customer"}.`,
      `I need: ${services.join(", ") || "yard work"}.`,
      wantsLawn ? `Plan: ${chosen}.` : "",
      address ? `Address: ${address}.` : "",
      details,
    ]);

  async function submit(event: FormEvent) {
    event.preventDefault();
    const found: Errors = {};
    if (!open) {
      if (address.trim().length < 5) found.address = "Enter the address of the yard.";
      if (showErrors(found)) return;
      moved.current = true;
      setOpen(true);
      track("Request step 2");
      count("price");
      findYard();
      return;
    }
    if (services.length === 0) {
      found.services = "Pick at least one job.";
      setPicking(true);
    }
    if (digits(phone).length !== 10) found.phone = "Enter a 10-digit number.";
    if (showErrors(found)) return;
    moved.current = true;
    setStatus("sending");
    try {
      const response = await fetch("/api/requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          phone,
          address,
          services,
          frequency: wantsLawn ? chosen : "",
          details,
          yard: yard && { lotSqFt: yard.lotSqFt, greenSqFt: yard.greenSqFt },
          website,
          page: window.location.pathname,
        }),
      });
      if (!response.ok) throw new Error(String(response.status));
      setStatus("sent");
      track("Request sent", { page: window.location.pathname });
    } catch {
      setStatus("failed");
      track("Request failed");
    }
  }

  const invalid = (key: keyof Errors) => ({
    "data-field": key,
    "aria-invalid": Boolean(errors[key]),
    "aria-describedby": errors[key] ? `${id}-${key}` : undefined,
  });
  const error = (key: keyof Errors) =>
    errors[key] && (
      <p className="ask-error" id={`${id}-${key}`}>
        {errors[key]}
      </p>
    );

  if (!open) {
    return (
      <form className="ask" ref={box} onSubmit={submit} noValidate aria-label={action}>
        <div className="ask-one">
          <label>
            <span>{addressLabel}</span>
            <input
              {...invalid("address")}
              data-focus=""
              value={address}
              onChange={(event) => {
                setAddress(event.target.value);
                clear("address");
              }}
              autoComplete="street-address"
              enterKeyHint="go"
              placeholder={addressHint}
              maxLength={200}
            />
          </label>
          <button type="submit" className="btn">
            {action}
          </button>
        </div>
        {error("address")}
      </form>
    );
  }

  if (status === "sent") {
    return (
      <form className="ask ask-sent" ref={box}>
        <h2 tabIndex={-1} data-focus="">
          Request sent
        </h2>
        <p>
          Thanks{name.trim() && `, ${name.trim().split(" ")[0]}`}. We'll text or call{" "}
          <span className="together">{phone}</span> about{" "}
          {address}.
        </p>
        <p>
          Want it sooner? Text us photos of the yard, or call{" "}
          <a href={PHONE_HREF}>{PHONE_DISPLAY}</a>.
        </p>
        <a className="btn" href={asText()}>
          Text us photos
        </a>
      </form>
    );
  }

  return (
    <form className="ask ask-open" ref={box} onSubmit={submit} noValidate aria-label={action}>
      <div className="ask-yard" aria-live="polite">
        <YardPhoto lookup={lookup} />
        <div className="ask-price">
          {services.length > 0 && !wantsLawn ? (
            <>
              <strong>Priced by the job</strong>
              <p>We'll text or call with your price.</p>
            </>
          ) : (
            <>
              {!wantsLawn && <p>Regular lawn care</p>}
              <strong>
                {sized && wantsLawn ? "" : "From "}
                {dollars(price)} a month
              </strong>
              <p>{dollars(price * 0.9)} your first month. No contract.</p>
              {wantsLawn && services.length > 1 && <p>The other jobs are priced separately.</p>}
            </>
          )}
        </div>
      </div>

      <div className="ask-rest">
        <h2 tabIndex={-1} data-focus="">
          {walkthrough ? action : "Get your exact price"}
        </h2>
        <p className="ask-at">
          {address}{" "}
          <button
            type="button"
            onClick={() => {
              running.current?.abort();
              moved.current = true;
              setStatus("idle");
              setErrors({});
              setOpen(false);
            }}
          >
            Change
          </button>
        </p>

        {picking ? (
          <>
            <fieldset aria-describedby={errors.services ? `${id}-services` : undefined}>
              <legend className="vh">Jobs</legend>
              <div className="picks">
                {SERVICE_OPTIONS.map((job, index) => (
                  <label key={job}>
                    <input
                      type="checkbox"
                      checked={services.includes(job)}
                      data-field={index === 0 ? "services" : undefined}
                      onChange={() => {
                        clear("services");
                        setServices((current) =>
                          current.includes(job) ? current.filter((item) => item !== job) : [...current, job],
                        );
                      }}
                    />
                    <span>{job}</span>
                  </label>
                ))}
              </div>
              {error("services")}
            </fieldset>

            {wantsLawn && (
              <fieldset className="ask-plan">
                <legend>Lawn care plan</legend>
                <div>
                  {(
                    [
                      ["scope", config.scopes.map((scope) => scope.label)],
                      ["frequency", config.frequencies.map(visits)],
                    ] as const
                  ).map(([key, labels]) => (
                    <div className="picks" key={key}>
                      {labels.map((label, index) => (
                        <label key={label}>
                          <input
                            type="radio"
                            name={`${id}-${key}`}
                            checked={plan[key] === index}
                            onChange={() => setPlan((current) => ({ ...current, [key]: index }))}
                          />
                          <span>{label}</span>
                        </label>
                      ))}
                    </div>
                  ))}
                </div>
              </fieldset>
            )}
          </>
        ) : (
          <p className="ask-for">
            <strong>{services.join(", ")}</strong>
            {wantsLawn && `: ${config.scopes[plan.scope]?.label}, ${visits(config.frequencies[plan.frequency] ?? config.frequencies[0])}`}{" "}
            <button type="button" onClick={() => setPicking(true)}>
              Change or add jobs
            </button>
          </p>
        )}

        {services.some((job) => NEEDS_WORDS.includes(job)) && (
          <label className="field">
            <span>What do you need done?</span>
            <textarea
              rows={2}
              value={details}
              onChange={(event) => setDetails(event.target.value)}
              maxLength={1500}
            />
          </label>
        )}

        <div className="ask-who">
          <label className="field">
            <span>Name</span>
            <input
              value={name}
              onChange={(event) => setName(event.target.value)}
              autoComplete="name"
              maxLength={100}
            />
          </label>
          <label className="field">
            <span>Phone</span>
            <input
              {...invalid("phone")}
              type="tel"
              enterKeyHint="send"
              value={phone}
              onChange={(event) => {
                setPhone(event.target.value);
                clear("phone");
              }}
              autoComplete="tel"
              maxLength={30}
            />
            {error("phone")}
          </label>
        </div>

        <div className="trap" aria-hidden="true">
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
          <p className="ask-failed" role="alert">
            Your request didn't go through. <a href={asText()}>Text it to us instead</a> or call{" "}
            <a href={PHONE_HREF}>{PHONE_DISPLAY}</a>.
          </p>
        )}
        <button type="submit" className="btn" disabled={status === "sending"}>
          {status === "sending" ? "Sending…" : status === "failed" ? "Try again" : walkthrough ? action : "Get my exact price"}
        </button>
        <p className="fine">
          By sending this you agree that we can text or call you
          {walkthrough ? " about your property" : " to confirm the price"}. See our{" "}
          <a href="/privacy">privacy page</a>.
        </p>
      </div>
    </form>
  );
}
