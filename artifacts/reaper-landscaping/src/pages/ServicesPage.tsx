import { ArrowRight } from "lucide-react";
import { SEO } from "../components/SEO";
import { SiteHeader } from "../components/SiteHeader";
import { SiteFooter } from "../components/SiteFooter";
import { SERVICES } from "../lib/site";

export default function ServicesPage() {
  return (
    <div className="site">
      <SEO
        title="Landscaping & Lawn Care Services | EDH Landscaping"
        description="Everything EDH Landscaping does in El Dorado Hills: lawn care, yard cleanup, trimming, mulch, sprinkler repair, weed control and sod."
        path="/services"
        crumbs={[{ name: "Services", path: "/services" }]}
      />
      <SiteHeader />
      <main id="main">
        <section className="sec sec-first">
          <h1>Our services</h1>
          <p className="lead">
            Pick a job to see what's included, then send a request. You can ask for several at once.
          </p>
          <ul className="rows">
            {SERVICES.map((service) => (
              <li key={service.slug}>
                <a href={`/services/${service.slug}`}>
                  <strong>{service.name}</strong>
                  <span>{service.line}</span>
                  <ArrowRight size={22} aria-hidden="true" />
                </a>
              </li>
            ))}
            <li>
              <a href="/commercial-hoa">
                <strong>Commercial and HOA</strong>
                <span>Grounds care for business properties and shared spaces.</span>
                <ArrowRight size={22} aria-hidden="true" />
              </a>
            </li>
          </ul>
          <p className="after">
            Not on the list? <a href="/#request">Tell us what you need</a> and we'll say if we can
            do it.
          </p>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
