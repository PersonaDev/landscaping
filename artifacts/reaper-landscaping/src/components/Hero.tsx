import type { ReactNode } from "react";
import { PHONE_DISPLAY } from "../lib/site";
import { smsHref } from "../lib/sms";

export interface Proof {
  words: string;
  who: string;
}

/** Each one is a full sentence from the customer's review in lib/reviews.ts. */
const PROOF: Proof = {
  words: "Called on a Monday, they were at our house Friday.",
  who: "Mike & Sue F., El Dorado Hills",
};

interface Props {
  title: string;
  crumbs?: ReactNode;
  /** One short line under the title. */
  children?: ReactNode;
  form?: ReactNode;
  /** What a customer said, shown right above the form. */
  proof?: Proof | null;
  /** The biggest title size, for the home page's short title. */
  big?: boolean;
}

/** The top of every page. With a form, one calm photo fills the screen behind it. */
export function Hero({ title, crumbs, children, form, proof = PROOF, big }: Props) {
  if (!form) {
    return (
      <section className="top wrap">
        {crumbs}
        <h1>{title}</h1>
        {children}
      </section>
    );
  }
  return (
    <section className={big ? "hero hero-big" : "hero"} id="request">
      <img
        src="/images/hero-lawn.webp"
        width="1024"
        height="768"
        alt="A mown lawn with misty hills behind it"
        fetchPriority="high"
      />
      <div className="hero-copy">
        {crumbs}
        <h1>{title}</h1>
        {children}
      </div>
      <div className="hero-foot">
        {proof && (
          <figure className="proof">
            <blockquote>&ldquo;{proof.words}&rdquo;</blockquote>
            <figcaption>{proof.who}</figcaption>
          </figure>
        )}
        {form}
        <a className="hero-text" href={smsHref(["Hi EDH Landscaping, I'd like a price for my yard."])}>
          Or text us a photo: {PHONE_DISPLAY}
        </a>
      </div>
    </section>
  );
}
