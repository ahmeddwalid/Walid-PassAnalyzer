interface GaugeProps {
  /** Filled steps, 0 to 5. */
  filled: number;
  size?: number;
}

const STEPS = 5;
const START = 200;
const SWEEP = 140;
const GAP = 5;

function polar(cx: number, cy: number, radius: number, degrees: number): [number, number] {
  const radians = (degrees * Math.PI) / 180;
  return [cx + radius * Math.cos(radians), cy + radius * Math.sin(radians)];
}

function arc(cx: number, cy: number, radius: number, from: number, to: number): string {
  const [x1, y1] = polar(cx, cy, radius, from);
  const [x2, y2] = polar(cx, cy, radius, to);
  return `M ${x1.toFixed(2)} ${y1.toFixed(2)} A ${radius} ${radius} 0 0 1 ${x2.toFixed(2)} ${y2.toFixed(2)}`;
}

/** A five-step dial, the same shape as the brand mark, used for the verdict. */
export function Gauge({ filled, size = 96 }: GaugeProps) {
  const segment = (SWEEP - GAP * (STEPS - 1)) / STEPS;
  return (
    <svg
      className="gauge"
      width={size}
      height={size * 0.62}
      viewBox="0 0 100 62"
      aria-hidden="true"
      focusable="false"
    >
      {Array.from({ length: STEPS }, (_, index) => {
        const from = START + index * (segment + GAP);
        return (
          <path
            key={index}
            d={arc(50, 56, 42, from, from + segment)}
            className="gauge__step"
            data-filled={index < filled ? 'true' : undefined}
          />
        );
      })}
    </svg>
  );
}
