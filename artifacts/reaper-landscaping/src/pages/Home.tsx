import { Check, Minus } from "lucide-react";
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

/** Reviews about what people ask first: how soon, how reliable, how easy. */
const HOME_REVIEWS = ["Mike & Sue F.", "Richard K.", "Tom S."].map(
  (name) => REVIEWS.find((review) => review.name === name)!,
);

function Said({ review }: { review: (typeof REVIEWS)[number] }) {
  return (
    <figure>
      <blockquote>&ldquo;{review.text}&rdquo;</blockquote>
      <figcaption>
        <strong>{review.name}</strong>, {review.location}
      </figcaption>
    </figure>
  );
}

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
          <div className="plan-prices">
            {config.frequencies.map((frequency, index) => (
              <button type="button" key={frequency.label} onClick={() => choose(frequency.label)}>
                <strong>${calcPrice(index, level, config.frequencies, config.scopes)}</strong>
                <span>
                  a month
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
          <ul>
            {level > 0 && (
              <li className="plan-plus">Everything in {config.scopes[level - 1].label}, plus</li>
            )}
            {config.services.map((service) =>
              service.minScope <= level ? (
                <li
                  key={service.name}
                  className={service.minScope < level ? "plan-had" : undefined}
                >
                  <Check size={18} aria-hidden="true" /> {capital(service.name)}
                </li>
              ) : (
                <li key={service.name} className="plan-no">
                  <Minus size={18} aria-hidden="true" />
                  <span className="vh">Not included: </span>
                  {capital(service.name)}
                </li>
              ),
            )}
          </ul>
        </li>
      ))}
    </ul>
  );
}

export default function Home() {
  const [lead, ...others] = HOME_REVIEWS;
  return (
    <div className="site">
      <SEO
        title="Landscaping & Lawn Care in El Dorado Hills, CA | EDH Landscaping"
        description="Lawn care, yard cleanup, trimming, mulch and sprinkler repair in El Dorado Hills and nearby towns. Plans from $45 a month. Send a request and get a price for your yard."
        faq={FAQ_ITEMS}
      />
      <SiteHeader quoteHref="#request" />
      <main id="main">
        <Hero title="Landscaping in El Dorado Hills" form={<RequestForm />} yard="walk">
          <p>
            Lawn care, cleanups, trimming and repairs. Plans start at $45 a month with no contract,
            and your first month is 10% off.
          </p>
        </Hero>

        <Section id="reviews">
          <h2 className="vh">What customers say</h2>
          <div className="said">
            <Said review={lead} />
            <div>
              {others.map((review) => (
                <Said key={review.name} review={review} />
              ))}
              <p className="after">
                <a href="/testimonials">Read all the reviews</a>
              </p>
            </div>
          </div>
        </Section>

        <section className="split green" id="services">
          <img
            src="/images/bed-1400.webp"
            srcSet="/images/bed-720.webp 720w, /images/bed-1400.webp 1400w"
            sizes="(max-width: 900px) 100vw, 1110px"
            width="1400"
            height="1170"
            alt="A planting bed after trimming and weeding, with roses and a flowering shrub"
            loading="lazy"
            decoding="async"
          />
          <div>
            <h2>What we do</h2>
            <ServiceRows />
          </div>
        </section>

        <Section id="prices">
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

        <Section tone="pale" id="work">
          <h2>More of our work</h2>
          <div className="work">
            <figure>
              <WorkPhoto yard="front" sizes="(max-width: 700px) 100vw, 700px" />
              <figcaption>Front lawn cut and edged, beds cleared.</figcaption>
            </figure>
            <figure>
              <WorkPhoto yard="side" sizes="(max-width: 700px) 100vw, 440px" />
              <figcaption>Side path cleared.</figcaption>
            </figure>
          </div>
        </Section>

        <Section id="areas">
          <h2>Where we work</h2>
          <Towns />
          <LocalNotes notes={EDH_NOTES} />
        </Section>

        <Section tone="pale">
          <div className="asked">
            <h2>Questions</h2>
            <Faq items={FAQ_ITEMS} />
          </div>
        </Section>

        <Ask />
      </main>
      <SiteFooter quoteHref="#request" />
    </div>
  );
}
