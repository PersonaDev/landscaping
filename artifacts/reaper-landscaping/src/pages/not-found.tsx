import { Hero } from "../components/Hero";
import { SEO } from "../components/SEO";
import { SiteHeader } from "../components/SiteHeader";
import { SiteFooter } from "../components/SiteFooter";

export default function NotFound() {
  return (
    <div className="site">
      <SEO
        title="Page not found | EDH Landscaping"
        description="This page doesn't exist."
        path="/404"
        noIndex
      />
      <SiteHeader />
      <main id="main">
        <Hero title="We can't find that page">
          <p>
            It may have moved. Try <a href="/">the home page</a>,{" "}
            <a href="/services">our services</a> or <a href="/blog">the articles</a>.
          </p>
        </Hero>
      </main>
      <SiteFooter />
    </div>
  );
}
