import type { ReactNode } from "react";
import { ArrowRight, Phone } from "lucide-react";
import { PHONE_DISPLAY, PHONE_HREF } from "../lib/site";

interface Props {
  tone?: "cream" | "white" | "green" | "gold";
  id?: string;
  children: ReactNode;
}

export function Section({ tone = "cream", id, children }: Props) {
  return (
    <section className={`section ${tone}`} id={id}>
      <div className="wrap">{children}</div>
    </section>
  );
}

/** The two ways to get in touch, side by side. */
export function Ask({ href = "#request", label = "Request a quote" }: { href?: string; label?: string }) {
  return (
    <div className="ask-row">
      <a className="btn btn-go" href={href}>
        {label} <ArrowRight size={20} aria-hidden="true" />
      </a>
      <a className="btn btn-line" href={PHONE_HREF}>
        <Phone size={18} aria-hidden="true" /> Call {PHONE_DISPLAY}
      </a>
    </div>
  );
}
