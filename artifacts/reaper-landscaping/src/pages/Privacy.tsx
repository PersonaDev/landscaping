import { SEO } from "../components/SEO";
import { SiteHeader } from "../components/SiteHeader";
import { SiteFooter } from "../components/SiteFooter";
import { PHONE_DISPLAY, PHONE_HREF } from "../lib/site";

export default function Privacy() {
  return (
    <div className="site">
      <SEO
        title="Privacy | EDH Landscaping"
        description="What EDH Landscaping collects when you send a request, what it's used for and how to have it deleted."
        path="/privacy"
      />
      <SiteHeader />
      <main id="main">
        <section className="sec sec-first prose">
          <h1>Privacy</h1>
          <p>Last updated December 24, 2026</p>
          <h2>What we collect</h2>
          <p>
            When you send a request we keep what you type: your name, phone number, email if you
            give it, the property address, the jobs you picked and your notes. We also keep the page
            you sent it from and a scrambled form of your internet address, which helps us block
            spam.
          </p>
          <h2>What we use it for</h2>
          <p>
            To contact you about your request, price the job and do the work. We don't sell your
            information or share it for other companies' advertising. The companies that host our
            website, store its data and deliver our email handle it for us.
          </p>
          <h2>Visitor counts</h2>
          <p>
            We count visits and form use so we can improve the site. We don't put your name, phone
            number or address in those counts. The service area map loads its images from
            OpenStreetMap.
          </p>
          <h2>Do Not Track</h2>
          <p>We don't follow you across other websites, so the site works the same either way.</p>
          <h2>See or delete your information</h2>
          <p>
            Call or text <a href={PHONE_HREF}>{PHONE_DISPLAY}</a> and ask. If we change this page,
            we'll change the date at the top.
          </p>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
