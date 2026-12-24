const YARDS = {
  front: { what: "a front yard lawn", width: 1400, height: 1050 },
  side: { what: "a side yard path", width: 1400, height: 1867 },
  walk: { what: "a front walk and planting beds", width: 1400, height: 1050 },
} as const;

export type Yard = keyof typeof YARDS;

/** Phones draw the finished yard full width, and the before photo small. */
const small = { before: 720, after: 840 };

interface Props {
  yard: Yard;
  /** How wide the finished photo is drawn. */
  sizes?: string;
  /** For the photo at the top of a page. */
  first?: boolean;
  /** Only the finished yard, where the page is about a different kind of job. */
  plain?: boolean;
}

/** One finished yard, whole, with the same yard before we started set into its corner. */
export function WorkPhoto({
  yard,
  sizes = "(max-width: 900px) 100vw, 1150px",
  first = false,
  plain = false,
}: Props) {
  const { what, width, height } = YARDS[yard];
  const files = (state: "before" | "after") => ({
    src: `/images/work-${yard}-${state}-1400.webp`,
    srcSet: `/images/work-${yard}-${state}-${small[state]}.webp ${small[state]}w, /images/work-${yard}-${state}-1400.webp 1400w${
      state === "after" && yard !== "side" ? `, /images/work-${yard}-after-2200.webp 2200w` : ""
    }`,
    width,
    height,
    decoding: "async" as const,
  });
  return (
    <div className={`job job-${yard}`}>
      <img
        {...files("after")}
        sizes={sizes}
        alt={
          plain
            ? `${what.charAt(0).toUpperCase()}${what.slice(1)} we look after`
            : `After: ${what}, cut back and tidy`
        }
        loading={first ? "eager" : "lazy"}
        fetchPriority={first ? "high" : undefined}
      />
      {!plain && (
        <>
          <span className="job-tag" aria-hidden="true">
            After
          </span>
          <div className="job-before">
            <img
              {...files("before")}
              sizes="(max-width: 900px) 38vw, 260px"
              alt={`Before: ${what}, overgrown`}
              loading="lazy"
            />
            <span className="job-tag" aria-hidden="true">
              Before
            </span>
          </div>
        </>
      )}
    </div>
  );
}
