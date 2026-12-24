import { AREAS } from "../lib/site";

const OTHERS = ["Roseville", "Rocklin", "Sacramento"];

/** Towns with their own page are links. */
export function Towns({ current = "El Dorado Hills" }: { current?: string }) {
  const linked = [
    { name: "El Dorado Hills", href: "/" },
    ...AREAS.map((area) => ({ name: area.name, href: `/areas/${area.slug}` })),
  ];
  return (
    <ul className="towns">
      {linked.map(({ name, href }) => (
        <li key={name}>{name === current ? <span>{name}</span> : <a href={href}>{name}</a>}</li>
      ))}
      {OTHERS.map((name) => (
        <li key={name}>
          <span>{name}</span>
        </li>
      ))}
    </ul>
  );
}
