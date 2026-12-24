import { ArrowRight } from "lucide-react";
import { SERVICES } from "../lib/site";

const ROWS = [
  ...SERVICES.map(({ slug, name, line }) => ({ href: `/services/${slug}`, name, line })),
  {
    href: "/commercial-hoa",
    name: "Commercial and HOA",
    line: "Grounds care for business properties and shared spaces.",
  },
];

export function Rows({ items }: { items: { href: string; name: string; line: string }[] }) {
  return (
    <ul className="rows">
      {items.map(({ href, name, line }) => (
        <li key={href}>
          <a href={href}>
            <strong>{name}</strong>
            <span>{line}</span>
            <ArrowRight size={26} aria-hidden="true" />
          </a>
        </li>
      ))}
    </ul>
  );
}

export const ServiceRows = () => <Rows items={ROWS} />;
