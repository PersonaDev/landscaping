import type { ReactNode } from "react";
import type { WorkYard } from "./WorkPhoto";

export interface Proof {
  words: string;
  who: string;
}

/** What people worry about before they type an address. All of it is how the business already works. */
const TERMS = ["No contract", "Pay after your first visit"];

/** Each one is a full sentence from the customer's review in lib/reviews.ts. */
export const PROOF: Proof = {
  words: "They show up every single time, on schedule, and my yard has never looked this good.",
  who: "Barbara M., El Dorado Hills. Customer since 2023",
};

interface Props {
  title: string;
  crumbs?: ReactNode;
  /** One short line under the title. */
  children?: ReactNode;
  form?: ReactNode;
  /** What a customer said, shown right under the form. */
  proof?: Proof | null;
  /** The short promises under the form. */
  terms?: string[] | null;
  /** The finished yard behind the block. Without one, our front lawn shows. */
  yard?: WorkYard;
  /** The biggest title size, for the home page's short title. */
  big?: boolean;
}

/** One of our own front lawns. Phones show it half cut; on computers the block covers that part, so it shows finished. */
function HalfCut() {
  return (
    <figure className="joined">
      <picture>
        <source media="(max-width: 900px)" srcSet="/images/lawn-phone.webp" />
        <img
          src="/images/work-front-after-1400.webp"
          width="1400"
          height="1050"
          alt="A front lawn we cut"
          fetchPriority="high"
        />
      </picture>
      <figcaption>
        <span>Before</span>
        <span>After</span>
      </figcaption>
    </figure>
  );
}

/** The top of every page. With a form, a block shaped like the logo's D holds it over a yard we worked on. */
export function Hero({
  title,
  crumbs,
  children,
  form,
  proof = PROOF,
  terms = TERMS,
  yard,
  big,
}: Props) {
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
      <div className="hero-photo">
        {yard ? (
          <img
            src={`/images/work-${yard}-after-1400.webp`}
            srcSet={`/images/work-${yard}-after-840.webp 840w, /images/work-${yard}-after-1400.webp 1400w`}
            sizes="100vw"
            alt="A yard we finished"
            fetchPriority="high"
          />
        ) : (
          <HalfCut />
        )}
      </div>
      <div className="hero-block">
        <div className="hero-copy">
          {crumbs}
          <h1>{title}</h1>
          {children}
        </div>
        <div className="hero-foot">
          {form}
          {terms && (
            <ul className="terms">
              {terms.map((term) => (
                <li key={term}>{term}</li>
              ))}
            </ul>
          )}
          {proof && (
            <figure className="proof">
              <blockquote>&ldquo;{proof.words}&rdquo;</blockquote>
              <figcaption>{proof.who}</figcaption>
            </figure>
          )}
        </div>
      </div>
    </section>
  );
}
