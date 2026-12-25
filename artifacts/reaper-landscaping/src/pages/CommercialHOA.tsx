import { SEO } from "../components/SEO";
import { SiteHeader } from "../components/SiteHeader";
import { SiteFooter } from "../components/SiteFooter";
import { RequestForm } from "../components/RequestForm";
import { Hero } from "../components/Hero";
import { Section } from "../components/Section";
import { Included } from "../components/Included";
import { Notes } from "../components/Notes";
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

const INCLUDED = [
  "Mowing, edging and clear walkways",
  "Beds weeded and shrubs trimmed",
  "Seasonal cleanups with haul-off",
  "Sprinkler and drip checks and repairs",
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
      <SiteHeader onPhoto />
      <main id="main">
        <Hero
          title="Commercial and HOA landscaping in El Dorado Hills"
          yard="walk"
          proof={null}
          terms={null}
          form={
            <RequestForm
              service="Commercial or HOA property"
              addressLabel="Address of the property"
              action="Request a walkthrough"
            />
          }
        >
          <p>We'll walk the property with you, then send a quote</p>
        </Hero>

        <Section>
          <h2>What we look after</h2>
          <Included items={INCLUDED} />
          <Notes notes={STORY} />
        </Section>

        <Section>
          <h2>Questions</h2>
          <Faq items={FAQ} />
        </Section>
      </main>
      <SiteFooter quoteHref="#request" action="Request a walkthrough" />
    </div>
  );
}
