import { useEffect, useState } from "react";
import { Phone } from "lucide-react";
import { AREAS, PHONE_DISPLAY, PHONE_HREF, SERVICES } from "../lib/site";

export function SiteFooter({ quoteHref = "/#request" }: { quoteHref?: string }) {
  // The bar would cover the form it points to, so it steps aside while the form is on screen.
  const [formVisible, setFormVisible] = useState(false);
  useEffect(() => {
    const form = document.getElementById("request");
    if (!form) return;
    const observer = new IntersectionObserver(([entry]) => setFormVisible(entry.isIntersecting));
    observer.observe(form);
    return () => observer.disconnect();
  }, []);

  return (
    <>
      <footer className="sf">
        <div className="sf-in">
          <address>
            <strong>EDH Landscaping</strong>
            <span>El Dorado Hills, CA 95762</span>
            <a href={PHONE_HREF}>{PHONE_DISPLAY}</a>
          </address>
          <nav aria-label="Services">
            <h2>Services</h2>
            {SERVICES.map((service) => (
              <a key={service.slug} href={`/services/${service.slug}`}>
                {service.name}
              </a>
            ))}
            <a href="/commercial-hoa">Commercial &amp; HOA</a>
          </nav>
          <nav aria-label="Areas">
            <h2>Areas</h2>
            <a href="/">El Dorado Hills</a>
            {AREAS.map((area) => (
              <a key={area.slug} href={`/areas/${area.slug}`}>
                {area.name}
              </a>
            ))}
          </nav>
          <nav aria-label="More">
            <h2>More</h2>
            <a href="/testimonials">Reviews</a>
            <a href="/blog">Articles</a>
            <a href="/privacy">Privacy</a>
          </nav>
        </div>
        <p className="sf-end">© {new Date().getFullYear()} EDH Landscaping</p>
      </footer>
      <div className="mb" data-away={formVisible}>
        <a className="btn btn-quiet" href={PHONE_HREF}>
          <Phone size={18} aria-hidden="true" /> Call
        </a>
        <a className="btn btn-go" href={quoteHref}>
          Request a quote
        </a>
      </div>
    </>
  );
}
