import { useState } from "react";
import { MoveHorizontal } from "lucide-react";

interface Props {
  beforeSrc: string;
  afterSrc: string;
  beforeSrcSet?: string;
  afterSrcSet?: string;
  beforeAlt?: string;
  afterAlt?: string;
  eager?: boolean;
}

/** Drag to compare. A real range input sits on top, so keyboard, touch and page scrolling all work. */
export function BeforeAfter({
  beforeSrc,
  afterSrc,
  beforeSrcSet,
  afterSrcSet,
  beforeAlt = "Before",
  afterAlt = "After",
  eager = false,
}: Props) {
  const [position, setPosition] = useState(50);
  const shared = {
    width: 1400,
    height: 1050,
    sizes: "(max-width: 900px) 100vw, 680px",
    loading: eager ? ("eager" as const) : ("lazy" as const),
    decoding: "async" as const,
    draggable: false,
  };
  return (
    <div className="ba">
      <img
        {...shared}
        src={afterSrc}
        srcSet={afterSrcSet}
        alt={afterAlt}
        fetchPriority={eager ? "high" : undefined}
      />
      <img
        {...shared}
        src={beforeSrc}
        srcSet={beforeSrcSet}
        alt={beforeAlt}
        style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
      />
      <span className="ba-tag ba-left" aria-hidden="true">
        Before
      </span>
      <span className="ba-tag ba-right" aria-hidden="true">
        After
      </span>
      <span className="ba-line" style={{ left: `${position}%` }} aria-hidden="true">
        <span>
          <MoveHorizontal size={22} />
        </span>
      </span>
      <input
        type="range"
        min={0}
        max={100}
        value={position}
        onChange={(event) => setPosition(Number(event.target.value))}
        aria-label="Slide to compare before and after"
      />
    </div>
  );
}
