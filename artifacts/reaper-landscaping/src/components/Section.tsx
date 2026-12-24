import type { ReactNode } from "react";
import { PHONE_DISPLAY, PHONE_HREF } from "../lib/site";

interface Props {
  tone?: "white" | "pale" | "green";
  id?: string;
  children: ReactNode;
}

export function Section({ tone = "white", id, children }: Props) {
  return (
    <section className={`section ${tone}`} id={id}>
      <div className="wrap">{children}</div>
    </section>
  );
}

interface AskProps {
  title?: string;
  text?: string;
  href?: string;
  label?: string;
}

/** The last thing on a page: the two ways to get in touch, both easy to see. */
export function Ask({
  title = "Get a price for your yard",
  text = "Tell us what you need and where the yard is. We'll text or call you back.",
  href = "#request",
  label = "Request a quote",
}: AskProps) {
  return (
    <Section tone="green" id="contact">
      <div className="ask">
        <div>
          <h2>{title}</h2>
          <p className="lead">{text}</p>
          <a className="btn btn-go" href={href}>
            {label}
          </a>
        </div>
        <p className="ask-call">
          Call or text
          <a href={PHONE_HREF}>{PHONE_DISPLAY}</a>
        </p>
      </div>
    </Section>
  );
}
