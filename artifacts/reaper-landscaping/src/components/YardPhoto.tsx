export interface Yard {
  /** A 4 by 3 aerial photo. */
  photo: string;
  /** The edge of the lot, on a canvas 100 wide and 75 tall. */
  outline: [number, number][];
  lotSqFt: number;
  greenSqFt: number | null;
}

const feet = (value: number) => value.toLocaleString("en-US");

export function YardPhoto({
  lookup,
}: {
  lookup: { state: "looking" | "missing" } | { state: "found"; yard: Yard };
}) {
  if (lookup.state !== "found") {
    return lookup.state === "looking" ? (
      <p className="yard yard-empty">Finding your yard…</p>
    ) : (
      <p className="yard yard-missing">
        We couldn't find that address on the map. Check it, or send it and we'll measure the yard for
        you.
      </p>
    );
  }
  const { photo, outline, lotSqFt, greenSqFt } = lookup.yard;
  const edge = outline.map((point) => point.join(",")).join(" ");
  return (
    <figure className="yard">
      <div>
        <img src={photo} width="960" height="720" alt="Your yard from above, with the lot outlined" />
        <svg viewBox="0 0 100 75" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <path d={`M0,0H100V75H0Z M${edge}Z`} fillRule="evenodd" />
          <polygon points={edge} />
        </svg>
      </div>
      <figcaption>
        <span>
          <b>{feet(lotSqFt)} sq ft</b> lot
        </span>
        {greenSqFt ? (
          <span>
            <b>About {feet(greenSqFt)} sq ft</b> of lawn and plants
          </span>
        ) : null}
      </figcaption>
    </figure>
  );
}
