import { BeforeAfter } from "./BeforeAfter";

const YARDS = {
  front: "a front yard lawn",
  side: "a side yard path",
  walk: "a front walk and planting beds",
} as const;

export type Yard = keyof typeof YARDS;

export function WorkPhoto({ yard, eager = false }: { yard: Yard; eager?: boolean }) {
  return (
    <BeforeAfter
      beforeSrc={`/images/work-${yard}-before-1400.webp`}
      afterSrc={`/images/work-${yard}-after-1400.webp`}
      beforeSrcSet={`/images/work-${yard}-before-720.webp 720w, /images/work-${yard}-before-1400.webp 1400w`}
      afterSrcSet={`/images/work-${yard}-after-720.webp 720w, /images/work-${yard}-after-1400.webp 1400w`}
      beforeAlt={`Before: ${YARDS[yard]}, overgrown`}
      afterAlt={`After: ${YARDS[yard]}, cut back and tidy`}
      eager={eager}
    />
  );
}
