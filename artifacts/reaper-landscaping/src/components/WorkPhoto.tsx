const YARDS = {
  front: { what: "a front yard lawn", width: 1400, height: 1050 },
  side: { what: "a side yard path", width: 1400, height: 1867 },
  walk: { what: "a front walk and planting beds", width: 1400, height: 1050 },
} as const;

export type WorkYard = keyof typeof YARDS;

/** One yard we worked on, before and after, side by side. */
export function WorkPhoto({ yard }: { yard: WorkYard }) {
  const { what, width, height } = YARDS[yard];
  const photo = (state: "before" | "after", small: number) => (
    <figure>
      <img
        src={`/images/work-${yard}-${state}-1400.webp`}
        srcSet={`/images/work-${yard}-${state}-${small}.webp ${small}w, /images/work-${yard}-${state}-1400.webp 1400w`}
        sizes="50vw"
        width={width}
        height={height}
        alt={state === "before" ? `Before: ${what}, overgrown` : `After: ${what}, cut back and tidy`}
        loading="lazy"
        decoding="async"
      />
      <figcaption>{state === "before" ? "Before" : "After"}</figcaption>
    </figure>
  );
  return (
    <div className="pair">
      {photo("before", 720)}
      {photo("after", 840)}
    </div>
  );
}
