interface BrandMarkProps {
  size?: number;
}

/**
 * A dial split into the four tool colours, with the needle at the top.
 * Each arc is a quarter of the ring less a small gap.
 */
const ARCS = ['var(--c-analyze)', 'var(--c-generate)', 'var(--c-compare)', 'var(--c-dictionaries)'];
const RADIUS = 9;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;
const QUARTER = CIRCUMFERENCE / 4;
const GAP = 3.2;

export function BrandMark({ size = 28 }: BrandMarkProps) {
  return (
    <svg
      className="brand-mark"
      width={size}
      height={size}
      viewBox="0 0 36 36"
      aria-hidden="true"
      focusable="false"
    >
      <rect x="1" y="1" width="34" height="34" rx="10" fill="var(--mark-bg)" />
      <g transform="rotate(-90 18 18)">
        {ARCS.map((color, index) => (
          <circle
            key={color}
            cx="18"
            cy="18"
            r={RADIUS}
            fill="none"
            stroke={color}
            strokeWidth="3.4"
            strokeLinecap="round"
            strokeDasharray={`${QUARTER - GAP} ${CIRCUMFERENCE - QUARTER + GAP}`}
            strokeDashoffset={-(index * QUARTER + GAP / 2)}
          />
        ))}
      </g>
      <circle cx="18" cy="18" r="3" fill="var(--mark-ink)" />
    </svg>
  );
}
