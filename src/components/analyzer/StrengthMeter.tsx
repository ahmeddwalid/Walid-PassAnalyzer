import type { StrengthTier } from '../../lib/verdict';

interface StrengthMeterProps {
  tier: StrengthTier | null;
  label: string;
  busy?: boolean;
}

const STEPS = ['Very weak', 'Weak', 'Fair', 'Good', 'Strong'] as const;

export function StrengthMeter({ tier, label, busy = false }: StrengthMeterProps) {
  const summary =
    tier === null ? label : `Strength ${STEPS[tier] ?? 'Very weak'}, ${tier + 1} of 5`;
  return (
    <div
      className={`meter${tier === null ? '' : ` tier-${tier}`}${busy ? ' is-busy' : ''}`}
      role="img"
      aria-label={summary}
    >
      <div className="meter__track">
        {STEPS.map((step, index) => (
          <span
            key={step}
            className="meter__step"
            data-filled={tier !== null && index <= tier ? 'true' : undefined}
          />
        ))}
      </div>
      <span className="meter__label" aria-hidden="true">
        {label}
      </span>
    </div>
  );
}
