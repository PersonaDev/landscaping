import { ArrowRight, Check } from "lucide-react";
import { SEO } from "../components/SEO";
import { SiteHeader } from "../components/SiteHeader";
import { SiteFooter } from "../components/SiteFooter";
import { RequestForm } from "../components/RequestForm";
import { WorkPhoto } from "../components/WorkPhoto";
import { Faq } from "../components/Faq";
import { AREAS, getService } from "../lib/site";
import NotFound from "./not-found";

export default function ServicePage({ params }: { params: { slug: string } }) {
  const service = getService(params.slug);
  if (!service) return <NotFound />;
  return (
    <div className="site">
      <SEO
        title={`${service.title} | EDH Landscaping`}
        description={service.description}
        path={`/services/${service.slug}`}
        faq={service.faq}
        service={{
          name: service.h1,
          description: service.description,
          serviceTypes: [service.name],
        }}
        crumbs={[
          { name: "Services", path: "/services" },
          { name: service.name, path: `/services/${service.slug}` },
        ]}
      />
      <SiteHeader quoteHref="#request" />
      <main id="main">
        <section className="hero hero-inner">
          <div className="hero-in">
            <div className="hero-copy">
              <nav className="crumbs" aria-label="Breadcrumb">
                <a href="/">Home</a> / <a href="/services">Services</a>
              </nav>
              <h1>{service.h1}</h1>
              <p>{service.intro}</p>
              <ul>
                {service.includes.map((item) => (
                  <li key={item}>
                    <Check size={19} aria-hidden="true" /> {item}
                  </li>
                ))}
              </ul>
            </div>
            <div className="hero-form" id="request">
              <RequestForm service={service.name} />
            </div>
          </div>
        </section>

        <section className={`sec story${service.image ? "" : " story-text"}`}>
          <div>
            {service.sections.map((section) => (
              <div key={section.heading}>
                <h2>{section.heading}</h2>
                <p>{section.body}</p>
              </div>
            ))}
          </div>
          {service.image && (
            <figure>
              <WorkPhoto yard={service.image} />
              <figcaption>One of our yards. Slide to compare.</figcaption>
            </figure>
          )}
        </section>

        <section className="sec sec-faq">
          <h2>Questions</h2>
          <Faq items={service.faq} />
        </section>

        <section className="band">
          <div className="sec links">
            <div>
              <h2>Often done together</h2>
              <ul>
                {service.related.map((slug) => {
                  const other = getService(slug)!;
                  return (
                    <li key={slug}>
                      <a href={`/services/${slug}`}>
                        {other.name} <ArrowRight size={18} aria-hidden="true" />
                      </a>
                    </li>
                  );
                })}
              </ul>
            </div>
            <div>
              <h2>Nearby towns</h2>
              <ul>
                {AREAS.map((area) => (
                  <li key={area.slug}>
                    <a href={`/areas/${area.slug}`}>
                      {area.name} <ArrowRight size={18} aria-hidden="true" />
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter quoteHref="#request" />
    </div>
  );
}
