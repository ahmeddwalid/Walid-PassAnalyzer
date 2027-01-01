interface BrandMarkProps {
  size?: number;
}

/**
 * The asterisk that masks a password, with one arm broken off. The loose
 * arm is the one weak spot the analyzer finds.
 */
const ARMS = [
  'M16 16V3.8',
  'M16 16L26.57 22.1',
  'M16 16V28.2',
  'M16 16L5.43 22.1',
  'M16 16L5.43 9.9',
];
const LOOSE_ARM = 'M21.37 12.9L27.26 9.5';

export function BrandMark({ size = 28 }: BrandMarkProps) {
  return (
    <svg
      className="brand-mark"
      width={size}
      height={size}
      viewBox="0 0 32 32"
      aria-hidden="true"
      focusable="false"
      fill="none"
      strokeWidth="4.6"
      strokeLinecap="round"
    >
      {ARMS.map((d) => (
        <path key={d} d={d} stroke="var(--ink)" />
      ))}
      <path d={LOOSE_ARM} stroke="var(--brand-accent)" />
    </svg>
  );
}
