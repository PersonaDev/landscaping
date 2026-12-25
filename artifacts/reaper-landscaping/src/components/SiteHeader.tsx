import { PHONE_DISPLAY, PHONE_HREF } from "../lib/site";
import "../styles/site.css";

const NAV = [
  ["/#prices", "Prices"],
  ["/#work", "Our work"],
  ["/testimonials", "Reviews"],
] as const;

/** Sits on the photo on pages that have the form, and links to the form on pages that don't. */
export function SiteHeader({ onPhoto = false }: { onPhoto?: boolean }) {
  return (
    <header className={onPhoto ? "sh sh-photo" : "sh"}>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <a className="sh-brand" href="/" aria-label="EDH Landscaping home">
        <img src="/logo.svg" width="62" height="32" alt="EDH" />
        <span>Landscaping</span>
      </a>
      <nav className="sh-nav" aria-label="Main">
        {NAV.map(([href, label]) => (
          <a key={href} href={href}>
            {label}
          </a>
        ))}
        {!onPhoto && <a href="/#request">Get a price</a>}
      </nav>
      <a className="sh-phone" href={PHONE_HREF}>
        <span>{PHONE_DISPLAY}</span>
        <span>Call now</span>
      </a>
    </header>
  );
}
