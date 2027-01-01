interface BrandMarkProps {
  size?: number;
}

/**
 * A "P" whose bowl is a strength dial, split into the four tool colours.
 * The bowl is one path drawn four times, each copy dashed to show one
 * segment, so the cuts between colours stay square to the curve.
 */
const BOWL = 'M11.5 8H16.5A6.9 6.9 0 0 1 16.5 21.8H11.5';
const COLOURS = [
  'var(--c-analyze-mark)',
  'var(--c-generate-mark)',
  'var(--c-compare-mark)',
  'var(--c-dictionaries-mark)',
];
const GAP = 6;
const SEGMENT = (100 - GAP * (COLOURS.length - 1)) / COLOURS.length;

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
      <g fill="none" strokeWidth="4.4">
        {COLOURS.map((colour, index) => (
          <path
            key={colour}
            d={BOWL}
            pathLength={100}
            stroke={colour}
            strokeDasharray={`${SEGMENT} ${100 - SEGMENT}`}
            strokeDashoffset={-index * (SEGMENT + GAP)}
          />
        ))}
      </g>
      <path
        d="M11.5 8V28"
        fill="none"
        stroke="var(--mark-ink)"
        strokeWidth="4.4"
        strokeLinecap="round"
      />
    </svg>
  );
}
