import { SEO } from "../components/SEO";
import { SiteHeader } from "../components/SiteHeader";
import { SiteFooter } from "../components/SiteFooter";
import { RequestForm } from "../components/RequestForm";
import { Notes } from "../components/Notes";
import { Hero, type Proof } from "../components/Hero";
import { Section } from "../components/Section";
import { Rows } from "../components/Rows";
import { WorkPhoto } from "../components/WorkPhoto";
import { Faq } from "../components/Faq";
import { getArea, getService } from "../lib/site";
import NotFound from "./not-found";

/** Full sentences from reviews by customers in that town. */
const PROOF: Record<string, Proof> = {
  folsom: {
    words: "We've referred three families on our street already.",
    who: "Gary & Linda T., Folsom",
  },
  "granite-bay": {
    words: "EDH quoted it reasonably and has handled it every two weeks without fail.",
    who: "Diane R., Granite Bay",
  },
};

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
      <SiteHeader onPhoto />
      <main id="main">
        <Hero
          title={area.h1}
          yard={area.image === "front" ? "walk" : undefined}
          proof={PROOF[area.slug]}
          form={<RequestForm />}
          crumbs={
            <nav className="crumbs" aria-label="Breadcrumb">
              <a href="/">Home</a> / {area.name}
            </nav>
          }
        >
          <p>
            <span>Lawn care from $45 a month.</span>{" "}
            <span>10% off your first month.</span>
          </p>
        </Hero>

        <Section>
          <p className="lead">{area.intro}</p>
        </Section>
        <WorkPhoto yard={area.image} />

        <Section>
          <h2>What's different about yards in {area.name}</h2>
          <Notes notes={area.notes} />
        </Section>

        <Section>
          <h2>What we'd suggest here</h2>
          <Rows
            items={area.popular.map(({ slug, why }) => ({
              href: `/services/${slug}`,
              name: getService(slug)!.name,
              line: why,
            }))}
          />
        </Section>

        <Section>
          <h2>Questions from {area.name}</h2>
          <Faq items={area.faq} />
        </Section>
      </main>
      <SiteFooter quoteHref="#request" />
    </div>
  );
}
