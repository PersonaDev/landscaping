import { useCallback, useEffect, useState } from "react";
import { MessageCircle, Phone, RefreshCw, Trash2 } from "lucide-react";

const STATUSES = ["New", "Contacted", "Quoted", "Won", "Lost"] as const;
type Status = (typeof STATUSES)[number];

interface QuoteRequest {
  id: number;
  name: string;
  phone: string;
  email: string;
  address: string;
  services: string[];
  frequency: string;
  details: string;
  contactBy: "text" | "call" | "";
  yard: { lotSqFt: number; greenSqFt: number | null } | null;
  page: string;
  status: Status;
  notes: string;
  createdAt: string;
}

type Counts = Record<"visit" | "price" | "call" | "text" | "sent", number>;

const showPhone = (phone: string) =>
  phone.replace(/^(\d{3})(\d{3})(\d{4})$/, "($1) $2-$3");

const showTime = (value: string) =>
  new Date(value).toLocaleString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });

export function RequestsInbox({ onSignedOut }: { onSignedOut: () => void }) {
  const [requests, setRequests] = useState<QuoteRequest[] | null>(null);
  const [alerts, setAlerts] = useState(true);
  const [counts, setCounts] = useState<Counts | null>(null);
  const [filter, setFilter] = useState<Status | "Open" | "All">("Open");
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setError("");
    try {
      const response = await fetch("/api/requests", { credentials: "same-origin" });
      if (response.status === 401) return onSignedOut();
      if (!response.ok) throw new Error();
      const data = await response.json();
      setRequests(data.requests);
      setAlerts(data.alerts);
      setCounts(data.counts);
    } catch {
      setError("The requests didn't load. Check your connection and refresh.");
    }
    // onSignedOut only flips a flag in the parent, so it doesn't need to retrigger loading.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function save(id: number, change: Partial<Pick<QuoteRequest, "status" | "notes">>) {
    setError("");
    try {
      const response = await fetch(`/api/requests/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify(change),
      });
      if (response.status === 401) return onSignedOut();
      if (!response.ok) throw new Error();
      const saved = await response.json();
      setRequests((current) => current?.map((item) => (item.id === id ? saved : item)) ?? null);
    } catch {
      setError("That change wasn't saved. Try again.");
    }
  }

  async function remove(request: QuoteRequest) {
    if (!window.confirm(`Delete the request from ${request.name}? This can't be undone.`)) return;
    setError("");
    try {
      const response = await fetch(`/api/requests/${request.id}`, {
        method: "DELETE",
        credentials: "same-origin",
      });
      if (response.status === 401) return onSignedOut();
      if (!response.ok) throw new Error();
      setRequests((current) => current?.filter((item) => item.id !== request.id) ?? null);
    } catch {
      setError("The request wasn't deleted. Try again.");
    }
  }

  const matches = (request: QuoteRequest, name: typeof filter) =>
    name === "All" ||
    (name === "Open"
      ? request.status !== "Won" && request.status !== "Lost"
      : request.status === name);
  const shown = requests?.filter((request) => matches(request, filter)) ?? [];

  return (
    <section>
      <div className="flex items-center justify-between mb-5">
        <h1 className="text-2xl font-bold text-[#111111]">Requests</h1>
        <button
          onClick={load}
          className="flex items-center gap-2 min-h-[44px] px-3 text-[15px] font-medium text-[#006837]"
        >
          <RefreshCw className="w-4 h-4" /> Refresh
        </button>
      </div>

      {!alerts && (
        <p className="mb-5 rounded-xl bg-amber-50 border border-amber-200 px-4 py-3 text-[15px] text-amber-950">
          Email alerts are off, so check this page for new requests.
        </p>
      )}
      {error && (
        <p role="alert" className="mb-5 rounded-xl bg-red-50 px-4 py-3 text-[15px] text-red-800">
          {error}
        </p>
      )}

      {counts && (
        <dl className="mb-5 grid grid-cols-2 sm:grid-cols-5 gap-x-4 gap-y-3 rounded-2xl bg-white p-5 text-[#12241a]">
          <div className="col-span-full text-[15px] text-stone-600">Last 30 days</div>
          {(
            [
              ["visit", "Visitors"],
              ["price", "Looked up a price"],
              ["sent", "Sent a request"],
              ["call", "Tapped to call"],
              ["text", "Tapped to text"],
            ] as const
          ).map(([step, label]) => (
            <div key={step} className="flex flex-col-reverse justify-end">
              <dt className="text-[14px] leading-tight text-stone-600">{label}</dt>
              <dd className="text-2xl font-semibold tabular-nums">{counts[step].toLocaleString("en-US")}</dd>
            </div>
          ))}
        </dl>
      )}

      <div className="flex gap-2 overflow-x-auto pb-1 mb-5" role="group" aria-label="Show">
        {(["Open", ...STATUSES, "All"] as const).map((name) => (
          <button
            key={name}
            aria-pressed={filter === name}
            onClick={() => setFilter(name)}
            className={`min-h-[40px] px-4 rounded-full text-[15px] font-medium whitespace-nowrap ${
              filter === name ? "bg-[#006837] text-white" : "bg-white text-stone-700"
            }`}
          >
            {name} {requests ? requests.filter((request) => matches(request, name)).length : ""}
          </button>
        ))}
      </div>

      {!requests && !error && <p className="text-stone-600">Loading requests…</p>}
      {requests && shown.length === 0 && (
        <p className="rounded-2xl bg-white px-5 py-10 text-center text-stone-600">
          {requests.length === 0 ? "No requests yet." : "Nothing here."}
        </p>
      )}

      <ul className="space-y-4">
        {shown.map((request) => (
          <li key={request.id} className="rounded-2xl bg-white p-5 text-[#12241a]">
            <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
              <div>
                <h2 className="text-xl font-bold leading-tight">{request.name}</h2>
                <p className="text-[15px] text-stone-600">{showTime(request.createdAt)}</p>
              </div>
              <label className="text-[15px]">
                <span className="sr-only">Status for {request.name}</span>
                <select
                  value={request.status}
                  onChange={(event) => save(request.id, { status: event.target.value as Status })}
                  className="min-h-[44px] rounded-lg border border-stone-300 bg-white px-3 font-semibold"
                >
                  {STATUSES.map((status) => (
                    <option key={status}>{status}</option>
                  ))}
                </select>
              </label>
            </div>

            <p className="mt-3 text-[17px] font-semibold">
              {request.services.join(", ")}
              {request.frequency && ` (${request.frequency})`}
            </p>
            <p className="mt-1">
              <a
                className="text-[#006837] underline underline-offset-2"
                href={`https://maps.google.com/?t=k&q=${encodeURIComponent(request.address)}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                {request.address}
              </a>
            </p>
            {request.yard && (
              <p className="mt-1">
                {request.yard.lotSqFt.toLocaleString("en-US")} sq ft lot
                {request.yard.greenSqFt &&
                  `, about ${request.yard.greenSqFt.toLocaleString("en-US")} sq ft of lawn and plants`}
              </p>
            )}
            {request.details && <p className="mt-2 whitespace-pre-wrap">{request.details}</p>}
            {request.email && (
              <p className="mt-2">
                <a className="text-[#006837] underline underline-offset-2" href={`mailto:${request.email}`}>
                  {request.email}
                </a>
              </p>
            )}

            <p className="mt-3 text-[15px] text-stone-600">
              {showPhone(request.phone)}
              {request.contactBy && `. Wants a ${request.contactBy}.`}
            </p>
            <div className="mt-2 flex gap-2">
              {(request.contactBy === "call" ? ["call", "text"] : ["text", "call"]).map((way, index) => (
                <a
                  key={way}
                  href={`${way === "call" ? "tel" : "sms"}:+1${request.phone}`}
                  className={`flex-1 sm:flex-none sm:min-w-[130px] min-h-[48px] inline-flex items-center justify-center gap-2 rounded-xl px-5 font-bold ${
                    index === 0 ? "bg-[#006837] text-white" : "bg-[#eef5f0] text-[#00391f]"
                  }`}
                >
                  {way === "call" ? <Phone className="w-4 h-4" /> : <MessageCircle className="w-4 h-4" />}
                  {way === "call" ? "Call" : "Text"}
                </a>
              ))}
              <button
                onClick={() => remove(request)}
                aria-label={`Delete the request from ${request.name}`}
                className="ml-auto min-h-[48px] w-12 inline-flex items-center justify-center rounded-xl text-stone-500 hover:text-red-700"
              >
                <Trash2 className="w-5 h-5" />
              </button>
            </div>

            <label className="mt-4 block text-[15px] font-semibold">
              Your notes
              <textarea
                key={request.notes}
                defaultValue={request.notes}
                rows={2}
                maxLength={2000}
                onBlur={(event) => {
                  if (event.target.value !== request.notes) {
                    save(request.id, { notes: event.target.value });
                  }
                }}
                className="mt-1 block w-full rounded-lg border border-stone-300 px-3 py-2 text-[16px] font-normal"
              />
            </label>
          </li>
        ))}
      </ul>
    </section>
  );
}
