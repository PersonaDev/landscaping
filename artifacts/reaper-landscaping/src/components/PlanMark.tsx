/** The logo's three blocks. Each plan includes the one before it, so each adds a block. */
export function PlanMark({ level }: { level: number }) {
  const width = [15, 31, 46][Math.min(level, 2)];
  return (
    <svg className="mark" viewBox={`0 0 ${width} 22`} width={width} height="22" aria-hidden="true">
      {level > 1 && <path fill="#f17c52" d="M24 0h22v22H24z" />}
      {level > 0 && <path fill="#fbb03b" d="M10 0h10a11 11 0 0 1 0 22H10z" />}
      <path fill="#006837" d="M0 0h15v22H0z" />
    </svg>
  );
}
