import { SEO } from "../components/SEO";
import { SiteHeader } from "../components/SiteHeader";
import { SiteFooter } from "../components/SiteFooter";
import { RequestForm } from "../components/RequestForm";
import { Hero, PROOF } from "../components/Hero";
import { Section } from "../components/Section";
import { WorkPhoto } from "../components/WorkPhoto";
import { Rows } from "../components/Rows";
import { PlanMark } from "../components/PlanMark";
import { usePlanConfig } from "../hooks/usePlanConfig";
import { calcPrice, dollars, visits } from "../lib/quote";
import { REVIEWS } from "../lib/reviews";
import { SERVICES } from "../lib/site";
import { smsHref } from "../lib/sms";

/** Each one is a full sentence from that customer's review in lib/reviews.ts. */
const SAID = [
  {
    words:
      "They don't need me home, they just show up, do the job right, and send me a text when they're done.",
    who: "Tom S., El Dorado Hills",
  },
  {
    words: "I can call or text them and they always respond fast.",
    who: "Richard K., El Dorado Hills",
  },
];

const OTHER_JOBS = [
  ...SERVICES.filter((service) => service.slug !== "lawn-care").map(
    ({ slug, name }) => ({
      href: `/services/${slug}`,
      name,
    }),
  ),
  { href: "/commercial-hoa", name: "Commercial and HOA" },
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
                  ? `${config.scopes[level - 1].label}, plus ${list(jobs)}`
                  : capital(list(jobs))}
              </td>
              {config.frequencies.map((frequency, index) => (
                <td
                  className="prices-cost"
                  data-visits={visits(frequency)}
                  key={frequency.label}
                >
                  {dollars(
                    calcPrice(index, level, config.frequencies, config.scopes),
                  )}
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

export default function Home() {
  return (
    <div className="site">
      <SEO
        title="Landscaping & Lawn Care in El Dorado Hills, CA | EDH Landscaping"
        description="Lawn care, yard cleanup, trimming, mulch and sprinkler repair in El Dorado Hills and nearby towns. Plans from $45 a month. Enter your address and get a price for your yard."
      />
      <SiteHeader onPhoto />
      <main id="main">
        <Hero
          title={"El\u00a0Dorado\u00a0Hills lawn\u00a0care that\u00a0shows\u00a0up"}
          form={<RequestForm />}
          terms={["10% off your first month", "No contract", "Pay after your first visit"]}
          big
        >
          <p className="offer">
            <strong>From $45 a month</strong>
            <span>1 visit: mowing, edging and weeding</span>
          </p>
        </Hero>

        <figure className="proof-phone">
          <blockquote>&ldquo;{PROOF.words}&rdquo;</blockquote>
          <figcaption>{PROOF.who}</figcaption>
        </figure>

        <Section id="prices">
          <h2>Lawn care prices</h2>
          <Prices />
          <p className="by-job">
            Starting prices. We confirm yours before the first visit, and text you when the yard is
            done. Want it weekly?{" "}
            <a href={smsHref(["Hi EDH Landscaping, I'd like a price for weekly lawn care."])}>Text us</a>
          </p>
        </Section>

        <div id="work">
          <WorkPhoto yard="walk" />
        </div>

        <Section id="reviews">
          <h2 className="vh">What customers say</h2>
          <div className="said">
            {SAID.map(({ words, who }) => (
              <figure key={who}>
                <blockquote>&ldquo;{words}&rdquo;</blockquote>
                <figcaption>{who}</figcaption>
              </figure>
            ))}
          </div>
          <a className="more" href="/testimonials">
            Read all {REVIEWS.length} reviews
          </a>
        </Section>

        <Section>
          <h2>Other jobs</h2>
          <Rows items={OTHER_JOBS} />
        </Section>
      </main>
      <SiteFooter quoteHref="#request" />
    </div>
  );
}
