import { Check } from "lucide-react";
import { SEO } from "../components/SEO";
import { SiteHeader } from "../components/SiteHeader";
import { SiteFooter } from "../components/SiteFooter";
import { RequestForm } from "../components/RequestForm";
import { Hero } from "../components/Hero";
import { Ask, Section } from "../components/Section";
import { Towns } from "../components/Towns";
import { WorkPhoto } from "../components/WorkPhoto";
import { Faq } from "../components/Faq";
import { LocalNotes } from "../components/LocalNotes";
import { ServiceRows } from "../components/ServiceRows";
import { usePlanConfig } from "../hooks/usePlanConfig";
import { calcPrice, visits } from "../lib/quote";
import { REVIEWS } from "../lib/reviews";
import { EDH_NOTES, FAQ_ITEMS } from "../lib/site";

const capital = (text: string) => text.charAt(0).toUpperCase() + text.slice(1).toLowerCase();

function Prices() {
  const { config } = usePlanConfig();
  const choose = (frequency: string) => {
    window.dispatchEvent(new CustomEvent("edh:plan", { detail: frequency }));
    document.getElementById("request")?.scrollIntoView({ behavior: "smooth", block: "center" });
  };
  return (
    <ul className="plans">
      {config.scopes.map((scope, level) => (
        <li key={scope.label}>
          <h3>{scope.label}</h3>
          <ul>
            {level > 0 && <li>Everything in {config.scopes[level - 1].label}</li>}
            {config.services
              .filter((service) => service.minScope === level)
              .map((service) => (
                <li key={service.name}>
                  <Check size={18} aria-hidden="true" /> {capital(service.name)}
                </li>
              ))}
          </ul>
          <div className="plan-prices">
            {config.frequencies.map((frequency, index) => (
              <button type="button" key={frequency.label} onClick={() => choose(frequency.label)}>
                <span>
                  <strong>${calcPrice(index, level, config.frequencies, config.scopes)}</strong> a month
                  <br />
                  {frequency.label}
                  {visits(frequency)}
                </span>
                <b>
                  Choose<span className="vh"> {scope.label}</span>
                </b>
              </button>
            ))}
          </div>
        </li>
      ))}
    </ul>
  );
}

export default function Home() {
  const [lead, ...others] = REVIEWS.slice(0, 3);
  return (
    <div className="site">
      <SEO
        title="Landscaping & Lawn Care in El Dorado Hills, CA | EDH Landscaping"
        description="Lawn care, yard cleanup, trimming, mulch and sprinkler repair in El Dorado Hills and nearby towns. Plans from $45 a month. Send a request and get a price for your yard."
        faq={FAQ_ITEMS}
      />
      <SiteHeader quoteHref="#request" />
      <main id="main">
        <Hero
          title="Landscaping in El Dorado Hills"
          form={<RequestForm />}
          review
          proof={
            <figure>
              <WorkPhoto yard="front" />
              <figcaption>One of our yards. Slide to compare before and after.</figcaption>
            </figure>
          }
        >
          <p>
            Lawn care, cleanups, trimming and repairs. Tell us what your yard needs and we'll text
            or call with a price before any work starts.
          </p>
          <ul>
            <li>
              <Check size={20} aria-hidden="true" /> Plans from $45 a month
            </li>
            <li>
              <Check size={20} aria-hidden="true" /> 10% off your first month
            </li>
            <li>
              <Check size={20} aria-hidden="true" /> No contract
            </li>
          </ul>
        </Hero>

        <Section tone="green" id="work">
          <h2>More of our work</h2>
          <div className="work">
            <figure>
              <WorkPhoto yard="side" />
              <figcaption>Side path cleared.</figcaption>
            </figure>
            <figure>
              <WorkPhoto yard="walk" />
              <figcaption>Roses and shrubs trimmed, beds weeded.</figcaption>
            </figure>
          </div>
          <Ask />
        </Section>

        <Section tone="cream" id="prices">
          <div className="head">
            <h2>Lawn care prices</h2>
            <p>
              Starting prices for home yards. We confirm yours before the first visit, and new
              regular plans get 10% off the first month.
            </p>
          </div>
          <Prices />
          <p className="after">
            Cleanups, mulch, sod and repairs are priced by the job.{" "}
            <a href="#request">Send a request</a> and we'll quote it.
          </p>
        </Section>

        <Section tone="gold" id="reviews">
          <h2>What customers say</h2>
          <div className="said">
            <figure className="said-lead">
              <blockquote>&ldquo;{lead.text}&rdquo;</blockquote>
              <figcaption>
                <strong>{lead.name}</strong> {lead.location}
              </figcaption>
            </figure>
            <div>
              {others.map((review) => (
                <figure key={review.name}>
                  <blockquote>&ldquo;{review.text}&rdquo;</blockquote>
                  <figcaption>
                    <strong>{review.name}</strong> {review.location}
                  </figcaption>
                </figure>
              ))}
              <p className="after">
                <a href="/testimonials">Read all the reviews</a>
              </p>
            </div>
          </div>
        </Section>

        <Section tone="cream" id="services">
          <h2>What we do</h2>
          <ServiceRows />
        </Section>

        <Section tone="white" id="areas">
          <div className="head">
            <h2>Where we work</h2>
            <p>Based in El Dorado Hills. If you're close by, ask.</p>
          </div>
          <Towns />
          <h2 className="h-small">Good to know in El Dorado Hills</h2>
          <LocalNotes notes={EDH_NOTES} />
        </Section>

        <Section tone="green" id="contact">
          <div className="ask">
            <div>
              <h2>Get a price for your yard</h2>
              <p className="lead">
                Tell us what you need and where the yard is. We'll text or call you back.
              </p>
              <Ask />
            </div>
            <div>
              <h2 className="vh">Questions</h2>
              <Faq items={FAQ_ITEMS} />
            </div>
          </div>
        </Section>
      </main>
      <SiteFooter quoteHref="#request" />
    </div>
  );
}
