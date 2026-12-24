import { ArrowRight } from "lucide-react";
import { SEO } from "../components/SEO";
import { SiteHeader } from "../components/SiteHeader";
import { SiteFooter } from "../components/SiteFooter";
import { RequestForm } from "../components/RequestForm";
import { LocalNotes } from "../components/LocalNotes";
import { WorkPhoto } from "../components/WorkPhoto";
import { Faq } from "../components/Faq";
import { AREAS, getArea, getService } from "../lib/site";
import NotFound from "./not-found";

export default function AreaPage({ params }: { params: { slug: string } }) {
  const area = getArea(params.slug);
  if (!area) return <NotFound />;
  return (
    <div className="site">
      <SEO
        title={`${area.title} | EDH Landscaping`}
        description={area.description}
        path={`/areas/${area.slug}`}
        faq={area.faq}
        service={{
          name: area.h1,
          description: area.description,
          serviceTypes: area.popular.map(({ slug }) => getService(slug)!.name),
          areas: [area.name],
        }}
        crumbs={[{ name: area.name, path: `/areas/${area.slug}` }]}
      />
      <SiteHeader quoteHref="#request" />
      <main id="main">
        <section className="hero hero-inner hero-pic">
          <div className="hero-in">
            <div className="hero-copy">
              <nav className="crumbs" aria-label="Breadcrumb">
                <a href="/">Home</a> / <a href="/#areas">Areas</a>
              </nav>
              <h1>{area.h1}</h1>
              <p>{area.intro}</p>
            </div>
            <div className="hero-form" id="request">
              <RequestForm addressHint={`Street address, ${area.name}`} />
            </div>
            <div className="hero-photo">
              <WorkPhoto yard={area.image} eager />
            </div>
          </div>
        </section>

        <section className="sec">
          <h2>What's different about yards in {area.name}</h2>
          <LocalNotes notes={area.notes} />
        </section>

        <section className="band">
          <div className="sec">
            <h2>What we'd suggest here</h2>
            <ul className="rows">
              {area.popular.map(({ slug, why }) => (
                <li key={slug}>
                  <a href={`/services/${slug}`}>
                    <strong>{getService(slug)!.name}</strong>
                    <span>{why}</span>
                    <ArrowRight size={22} aria-hidden="true" />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="sec sec-faq">
          <h2>Questions from {area.name}</h2>
          <Faq items={area.faq} />
        </section>

        <section className="sec links">
          <div>
            <h2>Other towns nearby</h2>
            <ul>
              <li>
                <a href="/">
                  El Dorado Hills <ArrowRight size={18} aria-hidden="true" />
                </a>
              </li>
              {AREAS.filter((other) => other.slug !== area.slug).map((other) => (
                <li key={other.slug}>
                  <a href={`/areas/${other.slug}`}>
                    {other.name} <ArrowRight size={18} aria-hidden="true" />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </main>
      <SiteFooter quoteHref="#request" />
    </div>
  );
}
