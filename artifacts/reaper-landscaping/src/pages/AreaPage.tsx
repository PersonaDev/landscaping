import { SEO } from "../components/SEO";
import { SiteHeader } from "../components/SiteHeader";
import { SiteFooter } from "../components/SiteFooter";
import { RequestForm } from "../components/RequestForm";
import { LocalNotes } from "../components/LocalNotes";
import { Hero } from "../components/Hero";
import { Ask, Section } from "../components/Section";
import { Rows } from "../components/ServiceRows";
import { Towns } from "../components/Towns";
import { WorkPhoto } from "../components/WorkPhoto";
import { Faq } from "../components/Faq";
import { getArea, getService } from "../lib/site";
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
        <Hero
          title={area.h1}
         
          form={<RequestForm addressHint={`Street address, ${area.name}`} />}
          review
          proof={<WorkPhoto yard={area.image} />}
          crumbs={
            <nav className="crumbs" aria-label="Breadcrumb">
              <a href="/">Home</a> / <a href="/#areas">Areas</a>
            </nav>
          }
        >
          <p>{area.intro}</p>
        </Hero>

        <Section tone="cream">
          <h2>What's different about yards in {area.name}</h2>
          <LocalNotes notes={area.notes} />
        </Section>

        <Section tone="green">
          <h2>What we'd suggest here</h2>
          <Rows
            items={area.popular.map(({ slug, why }) => ({
              href: `/services/${slug}`,
              name: getService(slug)!.name,
              line: why,
            }))}
          />
        </Section>

        <Section tone="white">
          <div className="ask">
            <h2>Questions from {area.name}</h2>
            <Faq items={area.faq} />
          </div>
        </Section>

        <Section tone="cream">
          <h2>Other towns nearby</h2>
          <Towns current={area.name} />
        </Section>
        <Section tone="green">
          <h2>Get a price for your yard</h2>
          <Ask />
        </Section>
      </main>
      <SiteFooter quoteHref="#request" />
    </div>
  );
}
