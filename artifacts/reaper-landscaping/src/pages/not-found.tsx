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
        <section className="sec sec-first">
          <h1>We can't find that page</h1>
          <p className="lead">It may have moved. These should help:</p>
          <p className="after">
            <a href="/">Home</a> · <a href="/services">Services</a> · <a href="/blog">Articles</a>
          </p>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
