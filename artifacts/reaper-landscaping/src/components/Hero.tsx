import type { ReactNode } from "react";
import { PHONE_DISPLAY, PHONE_HREF } from "../lib/site";
import { WorkPhoto, type Yard } from "./WorkPhoto";

interface Props {
  title: string;
  crumbs?: ReactNode;
  children?: ReactNode;
  form?: ReactNode;
  /** The finished yard that fills the other half of the screen. */
  yard?: Yard;
  /** Leave out the before photo. */
  plain?: boolean;
}

/** The top of every page: what it is, how to call, the form, and a yard we finished. */
export function Hero({ title, crumbs, children, form, yard, plain }: Props) {
  if (!form) {
    return (
      <section className="top-short">
        <div className="wrap">
          {crumbs}
          <h1>{title}</h1>
          {children}
        </div>
      </section>
    );
  }
  return (
    <section className={yard ? "top" : "top top-plain"}>
      <div className="top-copy">
        {crumbs}
        <h1>{title}</h1>
        {children}
        <p className="top-call">
          Call or text <a href={PHONE_HREF}>{PHONE_DISPLAY}</a>
        </p>
      </div>
      <div className="top-form" id="request">
        {form}
      </div>
      {yard && (
        <div className="top-photo">
          <WorkPhoto yard={yard} plain={plain} first />
        </div>
      )}
    </section>
  );
}
