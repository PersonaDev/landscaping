import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { SEO } from "@/components/SEO";

const ALL_REVIEWS = [
  {
    name: "Barbara M.",
    location: "El Dorado Hills",
    since: "Customer since 2023",
    stars: 5,
    text: "I've had three different lawn services over the years and EDH Landscaping is by far the best. They show up every single time, on schedule, and my yard has never looked this good. Worth every penny of the $45.",
    detail: "Barbara's backyard had been neglected by two previous services that kept skipping visits.",
  },
  {
    name: "Gary & Linda T.",
    location: "Folsom",
    since: "Customer since 2023",
    stars: 5,
    text: "We were paying $120 a month with another company. Switched to EDH and honestly the work is better. Our neighbors keep asking who does our lawn. We've referred three families on our street already.",
    detail: null,
  },
  {
    name: "Richard K.",
    location: "El Dorado Hills",
    since: "Customer since 2024",
    stars: 5,
    text: "I'm 72 and can't do the yard myself anymore. These guys are polite, professional, and reliable. I can call or text them and they always respond fast. That matters more than people realize at my age.",
    detail: null,
  },
  {
    name: "Diane R.",
    location: "Granite Bay",
    since: "Customer since 2024",
    stars: 5,
    text: "We have a corner lot with a big front yard and a back slope that nobody else wanted to touch. EDH quoted it reasonably and has handled it every two weeks without fail. Couldn't ask for more.",
    detail: null,
  },
  {
    name: "Tom S.",
    location: "El Dorado Hills",
    since: "Customer since 2023",
    stars: 5,
    text: "I travel a lot for work and I used to come home to an embarrassing yard. Not anymore. They don't need me home, they just show up, do the job right, and send me a text when they're done.",
    detail: null,
  },
  {
    name: "Carolyn P.",
    location: "Rocklin",
    since: "Customer since 2024",
    stars: 5,
    text: "The edging alone is worth it. My previous service never did the borders clean, EDH Landscaping does it every single visit and it makes a huge difference. The yard looks manicured, not just mowed.",
    detail: null,
  },
  {
    name: "Mike & Sue F.",
    location: "El Dorado Hills",
    since: "Customer since 2023",
    stars: 5,
    text: "Called on a Monday, they were at our house Friday. We've been on their route ever since. Straightforward pricing, no drama, no invoicing confusion. Just good consistent service.",
    detail: null,
  },
  {
    name: "Evelyn H.",
    location: "Roseville",
    since: "Customer since 2024",
    stars: 5,
    text: "My son set this up for me after I kept struggling with the heat last summer. I can't say enough good things. The crew is always respectful of my garden beds and they leave everything tidy.",
    detail: null,
  },
  {
    name: "James O.",
    location: "Folsom",
    since: "Customer since 2024",
    stars: 5,
    text: "Super easy to work with. I text, they confirm. They show up on time, cut everything clean, and I don't have to think about it. Exactly what I needed.",
    detail: null,
  },
];

export default function Testimonials() {
  return (
    <div className="site">
      <SEO
        title="Customer Reviews | EDH Landscaping"
        description="What homeowners in El Dorado Hills, Folsom, Granite Bay, Rocklin and Roseville say about EDH Landscaping."
        path="/testimonials"
      />
      <SiteHeader />
      <main id="main">
        <section className="sec sec-first">
          <h1>What customers say</h1>
          <ul className="quotes">
            {ALL_REVIEWS.map((review) => (
              <li key={review.name}>
                <blockquote>&ldquo;{review.text}&rdquo;</blockquote>
                <strong>{review.name}</strong>
                <span>
                  {review.location}. {review.since}
                </span>
              </li>
            ))}
          </ul>
          <p className="after">
            <a href="/#request">Request a quote</a> for your own yard.
          </p>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
