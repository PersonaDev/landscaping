import { useEffect, useState } from "react";
import { PHONE_DISPLAY, PHONE_HREF } from "../lib/site";
import { count } from "../lib/count";
import { Towns } from "./Towns";

export function SiteFooter({
  quoteHref = "/#request",
  action = "Get a price",
}: {
  quoteHref?: string;
  action?: string;
}) {
  // The bar would cover the form it points to, so it steps aside while the form is on screen.
  const [formVisible, setFormVisible] = useState(quoteHref === "#request");
  useEffect(() => {
    const form = document.querySelector(".hero");
    if (!form) return;
    const observer = new IntersectionObserver(([entry]) => setFormVisible(entry.isIntersecting));
    observer.observe(form);
    return () => observer.disconnect();
  }, []);

  // Every public page has this footer, so visits, calls and texts are counted here.
  useEffect(() => {
    count("visit");
    const tapped = (event: MouseEvent) => {
      const href = (event.target as Element).closest("a")?.getAttribute("href") ?? "";
      if (href.startsWith("tel:")) count("call");
      if (href.startsWith("sms:")) count("text");
    };
    document.addEventListener("click", tapped);
    return () => document.removeEventListener("click", tapped);
  }, []);

  return (
    <>
      <footer className="sf">
        <div className="wrap">
          <div className="sf-top">
            <p>
              Call or text
              <a href={PHONE_HREF}>{PHONE_DISPLAY}</a>
            </p>
            <a className="btn" href={quoteHref}>
              {action}
            </a>
          </div>
          <Towns />
          <div className="sf-end">
            <span>EDH Landscaping, El Dorado Hills, CA 95762</span>
            <nav aria-label="More">
              <a href="/services">Services</a>
              <a href="/commercial-hoa">Commercial and HOA</a>
              <a href="/testimonials">Reviews</a>
              <a href="/blog">Articles</a>
              <a href="/privacy">Privacy</a>
            </nav>
          </div>
        </div>
      </footer>
      <div className="mb" data-away={formVisible}>
        <a href={PHONE_HREF}>Call</a>
        <a className="btn" href={quoteHref}>
          {action}
        </a>
      </div>
    </>
  );
}
