import { SEO } from "../components/SEO";
import { SiteHeader } from "../components/SiteHeader";
import { SiteFooter } from "../components/SiteFooter";
import { Hero } from "../components/Hero";
import { Ask, Section } from "../components/Section";
import { ServiceRows } from "../components/ServiceRows";

export default function ServicesPage() {
  return (
    <div className="site">
      <SEO
        title="Landscaping & Lawn Care Services | EDH Landscaping"
        description="Everything EDH Landscaping does in El Dorado Hills: lawn care, yard cleanup, trimming, mulch, sprinkler repair, fertilizing and sod."
        path="/services"
        crumbs={[{ name: "Services", path: "/services" }]}
      />
      <SiteHeader />
      <main id="main">
        <Hero title="Our services">
          <p>
            Pick a job to see what's included, then send a request. You can ask for several at once.
          </p>
        </Hero>
        <Section tone="cream">
          <h2 className="vh">All services</h2>
          <ServiceRows />
          <p className="after">
            Not on the list? <a href="/#request">Tell us what you need</a> and we'll say if we can
            do it.
          </p>
        </Section>
        <Section tone="green">
          <h2>Get a price for your yard</h2>
          <Ask href="/#request" />
        </Section>
      </main>
      <SiteFooter />
    </div>
  );
}
