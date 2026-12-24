import { Check } from "lucide-react";
import { SEO } from "../components/SEO";
import { SiteHeader } from "../components/SiteHeader";
import { SiteFooter } from "../components/SiteFooter";
import { RequestForm } from "../components/RequestForm";
import { Faq } from "../components/Faq";
import type { QA } from "../lib/site";

const FAQ: QA[] = [
  {
    q: "Do the home lawn care prices apply?",
    a: "No. Commercial and HOA properties get their own quote, based on the size, the work, how often we come and access. Offers for home yards don't apply.",
  },
  {
    q: "Can you maintain HOA common areas?",
    a: "Ask about shared lawns, beds, borders and walkways. We'll confirm which areas and jobs we can include.",
  },
  {
    q: "What should I send for a quote?",
    a: "The address, the areas that need care and the schedule you want. Photos, access instructions and your association's requirements help.",
  },
  {
    q: "Can I ask for a one-time cleanup?",
    a: "Yes. Send the details and we'll confirm the work and a date before anything is booked.",
  },
];

export default function CommercialHOA() {
  return (
    <div className="site">
      <SEO
        title="Commercial Landscaping & HOA Maintenance | El Dorado Hills"
        description="Commercial landscape maintenance for businesses, HOA common areas and managed communities in El Dorado Hills and nearby. Request a walkthrough and a quote."
        path="/commercial-hoa"
        image="/images/commercial-grounds-hero.jpg"
        faq={FAQ}
        crumbs={[{ name: "Commercial and HOA", path: "/commercial-hoa" }]}
        service={{
          name: "Commercial landscaping and HOA grounds maintenance",
          description:
            "Grounds maintenance for commercial properties, HOA common areas and managed communities in El Dorado Hills and nearby towns.",
          serviceTypes: [
            "Commercial landscape maintenance",
            "HOA common-area landscape maintenance",
          ],
        }}
      />
      <SiteHeader quoteHref="#request" />
      <main id="main">
        <section className="hero hero-inner">
          <div className="hero-in">
            <div className="hero-copy">
              <h1>Commercial and HOA landscaping in El Dorado Hills</h1>
              <p>
                Send us the address. We'll walk the property with you, agree what needs doing and
                how often, then send a quote.
              </p>
              <ul>
                {[
                  "Mowing, edging and clear walkways",
                  "Beds weeded and shrubs trimmed",
                  "Seasonal cleanups with haul-off",
                  "Sprinkler and drip checks and repairs",
                ].map((item) => (
                  <li key={item}>
                    <Check size={19} aria-hidden="true" /> {item}
                  </li>
                ))}
              </ul>
            </div>
            <div className="hero-form" id="request">
              <RequestForm
                service="Commercial or HOA property"
                heading="Request a walkthrough"
                addressHint="Property address and town"
              />
            </div>
          </div>
        </section>

        <section className="sec story story-text">
          <div>
            <div>
              <h2>Business properties</h2>
              <p>
                Lawns, entries and parking lot borders kept tidy. We agree the visit times with you
                so the work doesn't get in the way of customers.
              </p>
            </div>
            <div>
              <h2>HOA common areas</h2>
              <p>
                Shared lawns, beds and paths looked after to the standard your association sets.
                Send its maintenance requirements with your request.
              </p>
            </div>
            <div>
              <h2>Taking over from someone else</h2>
              <p>
                Tell us what's covered now and what's being missed. We'll quote the same work, so
                you can compare like with like.
              </p>
            </div>
          </div>
        </section>

        <section className="sec sec-faq">
          <h2>Questions</h2>
          <Faq items={FAQ} />
        </section>
      </main>
      <SiteFooter quoteHref="#request" />
    </div>
  );
}
