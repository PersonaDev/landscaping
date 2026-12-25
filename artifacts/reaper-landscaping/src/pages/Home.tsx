import { Fragment } from "react";
import { SEO } from "../components/SEO";
import { SiteHeader } from "../components/SiteHeader";
import { SiteFooter } from "../components/SiteFooter";
import { RequestForm } from "../components/RequestForm";
import { Hero } from "../components/Hero";
import { Section } from "../components/Section";
import { PlanMark } from "../components/PlanMark";
import { usePlanConfig } from "../hooks/usePlanConfig";
import { calcPrice, dollars, visits } from "../lib/quote";
import { REVIEWS } from "../lib/reviews";
import { SERVICES } from "../lib/site";

/** Reviews about what people ask first: is it worth it, do they answer, do they show up. */
const HOME_REVIEWS = ["Gary & Linda T.", "Richard K.", "Tom S."].map(
  (name) => REVIEWS.find((review) => review.name === name)!,
);

const BY_THE_JOB = [
  ...SERVICES.filter((service) => service.slug !== "lawn-care").map((service) => ({
    name: service.name.toLowerCase(),
    href: `/services/${service.slug}`,
  })),
  { name: "commercial or HOA properties", href: "/commercial-hoa" },
];

/** "Garden bed care", "Fertilizer", "Aeration" become "garden bed care, fertilizer and aeration". */
const list = (words: string[]) =>
  words
    .join(", ")
    .replace(/, ([^,]*)$/, " and $1")
    .toLowerCase();
const capital = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

function Prices() {
  const { config } = usePlanConfig();
  return (
    <table className="prices">
      <thead>
        <tr>
          <th scope="col">Plan</th>
          <th scope="col">What we do</th>
          {config.frequencies.map((frequency) => (
            <th scope="col" key={frequency.label}>
              {visits(frequency)}
            </th>
          ))}
          <th scope="col">
            <span className="vh">Choose a plan</span>
          </th>
        </tr>
      </thead>
      <tbody>
        {config.scopes.map((scope, level) => {
          const jobs = config.services
            .filter((service) => service.minScope === level)
            .map((service) => service.name);
          return (
            <tr key={scope.label}>
              <th scope="row">
                {scope.label}
                <PlanMark level={level} />
              </th>
              <td className="prices-what">
                {level > 0
                  ? `Everything in ${config.scopes[level - 1].label}, plus ${list(jobs)}`
                  : capital(list(jobs))}
              </td>
              {config.frequencies.map((frequency, index) => (
                <td className="prices-cost" data-visits={visits(frequency)} key={frequency.label}>
                  {dollars(calcPrice(index, level, config.frequencies, config.scopes))}
                </td>
              ))}
              <td className="prices-go">
                <a href="#request" data-plan={level}>
                  Choose<span className="vh"> {scope.label}</span>
                </a>
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}

function Said({ review }: { review: (typeof REVIEWS)[number] }) {
  return (
    <figure>
      <blockquote>&ldquo;{review.text}&rdquo;</blockquote>
      <figcaption>
        {review.name}, {review.location}
      </figcaption>
    </figure>
  );
}

export default function Home() {
  const [lead, ...others] = HOME_REVIEWS;
  return (
    <div className="site">
      <SEO
        title="Landscaping & Lawn Care in El Dorado Hills, CA | EDH Landscaping"
        description="Lawn care, yard cleanup, trimming, mulch and sprinkler repair in El Dorado Hills and nearby towns. Plans from $45 a month. Enter your address and get a price for your yard."
      />
      <SiteHeader onPhoto />
      <main id="main">
        <Hero title="Landscaping in El Dorado Hills" form={<RequestForm />} big>
          <p>
            <span>Lawn care from $45 a month.</span>{" "}
            <span>10% off your first month, no contract.</span>
          </p>
        </Hero>

        <Section id="prices">
          <h2>Lawn care prices</h2>
          <Prices />
          <p className="by-job">
            Priced by the job:{" "}
            {BY_THE_JOB.map(({ name, href }, index) => (
              <Fragment key={href}>
                {index > 0 && (index === BY_THE_JOB.length - 1 ? " and " : ", ")}
                <a href={href}>{name}</a>
              </Fragment>
            ))}
            . Lawn care prices are starting prices, and we confirm yours before the first visit. New
            regular plans get 10% off the first month.
          </p>
        </Section>

        <figure className="joined" id="work">
          <div>
            <picture>
              <source media="(max-width: 900px)" srcSet="/images/lawn-phone.webp" />
              <img
                src="/images/lawn-wide.webp"
                alt="One of our front lawns, uncut on the left and freshly cut on the right"
                loading="lazy"
                decoding="async"
              />
            </picture>
          </div>
          <figcaption>
            <span>Before</span>
            <span>After</span>
          </figcaption>
        </figure>

        <Section id="reviews">
          <h2 className="vh">What customers say</h2>
          <div className="said">
            <Said review={lead} />
            <div>
              {others.map((review) => (
                <Said key={review.name} review={review} />
              ))}
            </div>
          </div>
        </Section>
      </main>
      <SiteFooter quoteHref="#request" />
    </div>
  );
}
