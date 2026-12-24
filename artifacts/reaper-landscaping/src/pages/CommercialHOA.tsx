import { Check } from "lucide-react";
import { SEO } from "../components/SEO";
import { SiteHeader } from "../components/SiteHeader";
import { SiteFooter } from "../components/SiteFooter";
import { RequestForm } from "../components/RequestForm";
import { Hero } from "../components/Hero";
import { Ask, Section } from "../components/Section";
import { Story } from "../components/Story";
import { Towns } from "../components/Towns";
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

const STORY = [
  {
    heading: "Business properties",
    body: "Lawns, entries and parking lot borders kept tidy. We agree the visit times with you so the work doesn't get in the way of customers.",
  },
  {
    heading: "HOA common areas",
    body: "Shared lawns, beds and paths looked after to the standard your association sets. Send its maintenance requirements with your request.",
  },
  {
    heading: "Taking over from someone else",
    body: "Tell us what's covered now and what's being missed. We'll quote the same work, so you can compare like with like.",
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
        <Hero
          title="Commercial and HOA landscaping in El Dorado Hills"
         
          form={
            <RequestForm
              service="Commercial or HOA property"
              heading="Request a walkthrough"
              addressHint="Property address and town"
            />
          }
        >
          <p>
            We'll walk the property with you, agree what needs doing and how often, then send a
            quote.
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
        </Hero>

        <Section tone="cream">
          <Story sections={STORY} />
        </Section>

        <Section tone="white">
          <div className="ask">
            <h2>Questions</h2>
            <Faq items={FAQ} />
          </div>
        </Section>

        <Section tone="cream">
          <h2>Where we work</h2>
          <Towns />
        </Section>
        <Section tone="green">
          <h2>Tell us about the property</h2>
          <Ask label="Request a walkthrough" />
        </Section>
      </main>
      <SiteFooter quoteHref="#request" />
    </div>
  );
}
