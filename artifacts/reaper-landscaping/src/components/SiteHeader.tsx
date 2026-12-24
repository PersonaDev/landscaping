import { useState } from "react";
import { Menu, Phone, X } from "lucide-react";
import { PHONE_DISPLAY, PHONE_HREF } from "../lib/site";
import "../styles/site.css";

const NAV = [
  ["/services", "Services"],
  ["/#prices", "Prices"],
  ["/#work", "Our work"],
  ["/testimonials", "Reviews"],
  ["/#areas", "Areas"],
  ["/commercial-hoa", "Commercial & HOA"],
  ["/blog", "Articles"],
] as const;

export function SiteHeader({ quoteHref = "/#request" }: { quoteHref?: string }) {
  const [open, setOpen] = useState(false);
  return (
    <header className="sh" onKeyDown={(event) => event.key === "Escape" && setOpen(false)}>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <div className="sh-in">
        <a className="sh-brand" href="/" aria-label="EDH Landscaping home">
          <img src="/logo.svg" width="59" height="30" alt="EDH" />
          <span>Landscaping</span>
        </a>
        <nav className="sh-nav" aria-label="Main">
          {NAV.map(([href, label]) => (
            <a key={href} href={href}>
              {label}
            </a>
          ))}
        </nav>
        <a className="sh-phone" href={PHONE_HREF}>
          <Phone size={17} aria-hidden="true" /> {PHONE_DISPLAY}
        </a>
        <a className="btn btn-go sh-cta" href={quoteHref}>
          Request a quote
        </a>
        <a className="sh-call" href={PHONE_HREF} aria-label={`Call ${PHONE_DISPLAY}`}>
          <Phone size={21} aria-hidden="true" />
        </a>
        <button
          type="button"
          className="sh-menu"
          aria-expanded={open}
          aria-controls="site-menu"
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen(!open)}
        >
          {open ? <X size={24} aria-hidden="true" /> : <Menu size={24} aria-hidden="true" />}
        </button>
      </div>
      {open && (
        <nav className="sh-sheet" id="site-menu" aria-label="Mobile">
          {NAV.map(([href, label]) => (
            <a key={href} href={href} onClick={() => setOpen(false)}>
              {label}
            </a>
          ))}
          <a href={PHONE_HREF}>Call {PHONE_DISPLAY}</a>
        </nav>
      )}
    </header>
  );
}
