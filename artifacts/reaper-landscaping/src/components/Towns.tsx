import { Fragment } from "react";
import { AREAS, OTHER_AREAS } from "../lib/site";

/** Towns with their own page are links. */
export function Towns() {
  const towns = [
    { name: "El Dorado Hills", href: "/" },
    ...AREAS.map((area) => ({ name: area.name, href: `/areas/${area.slug}` })),
    ...OTHER_AREAS.map((name) => ({ name, href: "" })),
  ];
  return (
    <p className="towns">
      We work in{" "}
      {towns.map(({ name, href }, index) => (
        <Fragment key={name}>
          {index > 0 && (index === towns.length - 1 ? " and " : ", ")}
          {href ? <a href={href}>{name}</a> : name}
        </Fragment>
      ))}
      .
    </p>
  );
}
