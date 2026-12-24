import { SEO } from "../components/SEO";
import { SiteHeader } from "../components/SiteHeader";
import { SiteFooter } from "../components/SiteFooter";
import { RequestForm } from "../components/RequestForm";
import { Hero } from "../components/Hero";
import { Ask, Section } from "../components/Section";
import { Story } from "../components/Story";
import { Rows } from "../components/ServiceRows";
import { Towns } from "../components/Towns";
import { Included } from "../components/Included";
import { Faq } from "../components/Faq";
import { getService } from "../lib/site";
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
        <Hero
          title={service.h1}
          form={<RequestForm service={service.name} />}
          yard={service.image ?? "front"}
          plain={!service.image}
          crumbs={
            <nav className="crumbs" aria-label="Breadcrumb">
              <a href="/">Home</a> / <a href="/services">Services</a>
            </nav>
          }
        >
          <p>{service.intro}</p>
        </Hero>

        <Section>
          <h2>What's included</h2>
          <Included items={service.includes} />
          <Story sections={service.sections} />
        </Section>

        <Section tone="pale">
          <div className="asked">
            <h2>Questions</h2>
            <Faq items={service.faq} />
          </div>
        </Section>

        <Section>
          <h2>Often done together</h2>
          <Rows
            items={service.related.map((slug) => {
              const other = getService(slug)!;
              return { href: `/services/${slug}`, name: other.name, line: other.line };
            })}
          />
        </Section>
        <Section tone="pale">
          <h2>Where we work</h2>
          <Towns />
        </Section>
        <Ask />
      </main>
      <SiteFooter quoteHref="#request" />
    </div>
  );
}
