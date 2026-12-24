import { lazy, Suspense } from "react";
import { ArrowRight, Check } from "lucide-react";
import { SEO } from "../components/SEO";
import { SiteHeader } from "../components/SiteHeader";
import { SiteFooter } from "../components/SiteFooter";
import { RequestForm } from "../components/RequestForm";
import { WorkPhoto } from "../components/WorkPhoto";
import { Faq } from "../components/Faq";
import { LocalNotes } from "../components/LocalNotes";
import { ClientOnly } from "../components/ClientOnly";
import { usePlanConfig } from "../hooks/usePlanConfig";
import { calcPrice, visits } from "../lib/quote";
import { REVIEWS } from "../lib/reviews";
import { AREAS, EDH_NOTES, FAQ_ITEMS, OTHER_AREAS, SERVICES } from "../lib/site";

const ServiceAreaMap = lazy(() =>
  import("../components/ServiceAreaMap").then((module) => ({ default: module.ServiceAreaMap })),
);

const sentence = (text: string, level: number) =>
  level === 0 ? text.charAt(0).toUpperCase() + text.slice(1) : text;

function Prices() {
  const { config } = usePlanConfig();
  const choose = (frequency: string) => {
    window.dispatchEvent(new CustomEvent("edh:plan", { detail: frequency }));
    document.getElementById("request")?.scrollIntoView({ behavior: "smooth" });
  };
  return (
    <div className="plans">
      <table>
        <caption className="vh">Monthly prices by service level and number of visits</caption>
        <thead>
          <tr>
            <th scope="col">Plan</th>
            {config.frequencies.map((frequency) => (
              <th scope="col" key={frequency.label}>
                {frequency.label}
                {visits(frequency)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {config.scopes.map((scope, level) => {
            const added = config.services.filter((service) => service.minScope === level);
            return (
              <tr key={scope.label}>
                <th scope="row">
                  <strong>{scope.label}</strong>
                  <span>
                    {level > 0 && `Everything in ${config.scopes[level - 1].label}`}
                    {level > 0 && added.length > 0 && ", plus "}
                    {sentence(added.map((service) => service.name.toLowerCase()).join(", "), level)}
                    {level > 0 && added.length === 0 && ". Tell us what else you need."}
                  </span>
                </th>
                {config.frequencies.map((frequency, index) => (
                  <td key={frequency.label} data-label={`${frequency.label}${visits(frequency)}`}>
                    <button type="button" onClick={() => choose(frequency.label)}>
                      ${calcPrice(index, level, config.frequencies, config.scopes)}
                      <small>/mo</small>
                      <span className="vh">
                        {" "}
                        for {scope.label}, {frequency.label}. Request this plan
                      </span>
                    </button>
                  </td>
                ))}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export default function Home() {
  return (
    <div className="site">
      <SEO
        title="Landscaping & Lawn Care in El Dorado Hills, CA | EDH Landscaping"
        description="Lawn care, yard cleanup, trimming, mulch and sprinkler repair in El Dorado Hills and nearby towns. Plans from $45 a month. Send a request and get a price for your yard."
        faq={FAQ_ITEMS}
      />
      <SiteHeader quoteHref="#request" />
      <main id="main">
        <section className="hero">
          <div className="hero-in">
            <div className="hero-copy">
              <h1>Landscaping and yard care in El Dorado Hills</h1>
              <p>
                Tell us what your yard needs. We'll text or call with a price before any work
                starts.
              </p>
              <ul>
                <li>
                  <Check size={19} aria-hidden="true" /> Plans from $45 a month
                </li>
                <li>
                  <Check size={19} aria-hidden="true" /> 10% off your first month
                </li>
                <li>
                  <Check size={19} aria-hidden="true" /> No contract
                </li>
              </ul>
            </div>
            <div className="hero-form" id="request">
              <RequestForm />
            </div>
            <div className="hero-photo">
              <WorkPhoto yard="front" eager />
            </div>
          </div>
        </section>

        <section className="sec" id="services">
          <h2>What we do</h2>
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
        </section>

        <section className="band" id="work">
          <div className="sec">
            <h2>More of our work</h2>
            <div className="pair">
              <figure>
                <WorkPhoto yard="side" />
                <figcaption>Side yard: path cleared, beds cut back.</figcaption>
              </figure>
              <figure>
                <WorkPhoto yard="walk" />
                <figcaption>Front walk: roses and shrubs trimmed, beds weeded.</figcaption>
              </figure>
            </div>
          </div>
        </section>

        <section className="sec" id="prices">
          <div className="sec-head">
            <h2>Lawn care prices</h2>
            <p>
              Starting prices for home yards. We confirm yours before the first visit. New regular
              plans get 10% off the first month.
            </p>
          </div>
          <Prices />
          <p className="after">
            Cleanups, mulch, sod and repairs are priced by the job.{" "}
            <a href="#request">Send a request</a> and we'll quote it.
          </p>
        </section>

        <section className="sec" id="reviews">
          <h2>What customers say</h2>
          <ul className="quotes">
            {REVIEWS.slice(0, 3).map((review) => (
              <li key={review.name}>
                <blockquote>&ldquo;{review.text}&rdquo;</blockquote>
                <strong>{review.name}</strong>
                <span>{review.location}</span>
              </li>
            ))}
          </ul>
          <p className="after">
            <a href="/testimonials">Read all the reviews</a>
          </p>
        </section>

        <section className="sec">
          <h2>Good to know in El Dorado Hills</h2>
          <LocalNotes notes={EDH_NOTES} />
        </section>

        <section className="areas" id="areas">
          <div className="areas-in">
            <div>
              <h2>Where we work</h2>
              <p>Based in El Dorado Hills. If you're close by, ask.</p>
              <ul>
                {AREAS.map((area) => (
                  <li key={area.slug}>
                    <a href={`/areas/${area.slug}`}>
                      {area.name} <ArrowRight size={19} aria-hidden="true" />
                    </a>
                  </li>
                ))}
                {OTHER_AREAS.map((name) => (
                  <li key={name}>{name}</li>
                ))}
              </ul>
            </div>
            <div className="areas-map" role="img" aria-label="Map of the EDH Landscaping service area">
              <ClientOnly>
                <Suspense fallback={null}>
                  <ServiceAreaMap />
                </Suspense>
              </ClientOnly>
            </div>
          </div>
        </section>

        <section className="sec sec-faq" id="contact">
          <h2>Questions</h2>
          <Faq items={FAQ_ITEMS} />
        </section>
      </main>
      <SiteFooter quoteHref="#request" />
    </div>
  );
}
