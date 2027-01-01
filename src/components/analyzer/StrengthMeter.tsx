import type { StrengthTier } from '../../lib/verdict';

interface StrengthMeterProps {
  tier: StrengthTier;
  qualifier: string | null;
  zxcvbnScore: number;
}

const LABELS = ['Very weak', 'Weak', 'Fair', 'Good', 'Strong'] as const;

export function StrengthMeter({ tier, qualifier, zxcvbnScore }: StrengthMeterProps) {
  const label = LABELS[tier] ?? 'Very weak';
  const summary = qualifier
    ? `Strength ${label}, ${tier + 1} of 5 (${qualifier}; zxcvbn score ${zxcvbnScore} of 4)`
    : `Strength ${label}, ${tier + 1} of 5 (zxcvbn score ${zxcvbnScore} of 4)`;

  return (
    <div className="meter" role="img" aria-label={summary}>
      {LABELS.map((step, index) => (
        <span
          key={step}
          className="meter__step"
          data-filled={index <= tier ? 'true' : undefined}
          aria-hidden="true"
        />
      ))}
    </div>
  );
}
