import { SEO } from "../components/SEO";
import { SiteHeader } from "../components/SiteHeader";
import { SiteFooter } from "../components/SiteFooter";
import { Hero } from "../components/Hero";
import { Section } from "../components/Section";
import { Rows } from "../components/Rows";
import { Notes } from "../components/Notes";
import { Faq } from "../components/Faq";
import { EDH_NOTES, FAQ_ITEMS, SERVICES } from "../lib/site";

const ROWS = [
  ...SERVICES.map(({ slug, name, line }) => ({ href: `/services/${slug}`, name, line })),
  {
    href: "/commercial-hoa",
    name: "Commercial and HOA",
    line: "Grounds care for business properties and shared spaces.",
  },
];

export default function ServicesPage() {
  return (
    <div className="site">
      <SEO
        title="Landscaping & Lawn Care Services | EDH Landscaping"
        description="Everything EDH Landscaping does in El Dorado Hills: lawn care, yard cleanup, trimming, mulch, sprinkler repair, fertilizing and sod."
        path="/services"
        faq={FAQ_ITEMS}
        crumbs={[{ name: "Services", path: "/services" }]}
      />
      <SiteHeader />
      <main id="main">
        <Hero title="Our services">
          <p>
            Pick a job to see what's included, then send a request. You can ask for several at once.
          </p>
        </Hero>
        <Section>
          <h2 className="vh">All services</h2>
          <Rows items={ROWS} />
          <p className="after">
            Not on the list? <a href="/#request">Tell us what you need</a> and we'll say if we can
            do it.
          </p>
        </Section>
        <Section>
          <h2>Questions</h2>
          <Faq items={FAQ_ITEMS} />
        </Section>
        <Section>
          <h2>Good to know in El Dorado Hills</h2>
          <Notes notes={EDH_NOTES} />
        </Section>
      </main>
      <SiteFooter />
    </div>
  );
}
