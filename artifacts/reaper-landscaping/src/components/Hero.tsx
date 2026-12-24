import type { ReactNode } from "react";
import { REVIEWS } from "../lib/reviews";

interface Props {
  title: string;
  crumbs?: ReactNode;
  children?: ReactNode;
  form?: ReactNode;
  /** A customer's words under the form. */
  review?: boolean;
  /** Real work: under the text on wide screens, under the form on phones. */
  proof?: ReactNode;
}

/** The top of every page: what it is, what it costs, and the form. */
export function Hero({ title, crumbs, children, form, proof, review = false }: Props) {
  return (
    <section className={form ? "hero" : "hero hero-short"}>
      <div className="wrap hero-in">
        <div className="hero-copy">
          {crumbs}
          <h1>{title}</h1>
          {children}
        </div>
        {form && (
          <div className="hero-form" id="request">
            {form}
            {review && (
              <figure className="hero-said">
                <blockquote>
                  &ldquo;They show up every single time, on schedule, and my yard has never looked
                  this good.&rdquo;
                </blockquote>
                <figcaption>
                  {REVIEWS[0].name}, {REVIEWS[0].location}
                </figcaption>
              </figure>
            )}
          </div>
        )}
        {proof && <div className="hero-proof">{proof}</div>}
      </div>
    </section>
  );
}
