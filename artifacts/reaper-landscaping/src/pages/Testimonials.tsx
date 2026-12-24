import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { SEO } from "@/components/SEO";
import { REVIEWS } from "@/lib/reviews";

export default function Testimonials() {
  return (
    <div className="site">
      <SEO
        title="Customer Reviews | EDH Landscaping"
        description="What homeowners in El Dorado Hills, Folsom, Granite Bay, Rocklin and Roseville say about EDH Landscaping."
        path="/testimonials"
      />
      <SiteHeader />
      <main id="main">
        <section className="sec sec-first">
          <h1>What customers say</h1>
          <ul className="quotes">
            {REVIEWS.map((review) => (
              <li key={review.name}>
                <blockquote>&ldquo;{review.text}&rdquo;</blockquote>
                <strong>{review.name}</strong>
                <span>
                  {review.location}. {review.since}
                </span>
              </li>
            ))}
          </ul>
          <p className="after">
            <a href="/#request">Request a quote</a> for your own yard.
          </p>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
