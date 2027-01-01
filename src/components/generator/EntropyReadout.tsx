/* eslint-disable react-refresh/only-export-components */
export type EntropyBand = 'limited' | 'adequate' | 'strong' | 'exceptional';

export function entropyBand(bits: number): {
  band: EntropyBand;
  label: string;
  detail: string;
} {
  if (bits < 60) {
    return {
      band: 'limited',
      label: 'Limited',
      detail: 'Below what is usually recommended for a password on its own.',
    };
  }
  if (bits < 80) {
    return {
      band: 'adequate',
      label: 'Good',
      detail: 'Fine for most online accounts, especially with MFA.',
    };
  }
  if (bits < 100) {
    return {
      band: 'strong',
      label: 'Strong',
      detail: 'Well out of reach of brute force.',
    };
  }
  return {
    band: 'exceptional',
    label: 'Very strong',
    detail: 'Far beyond any practical brute-force attack.',
  };
}

interface EntropyReadoutProps {
  bits: number;
  searchSpaceLog10: number;
  poolLabel: string;
  facts: Array<{ label: string; value: string }>;
  breakdown?: Array<{ label: string; bits: number }>;
}

export function EntropyReadout({
  bits,
  searchSpaceLog10,
  poolLabel,
  facts,
  breakdown,
}: EntropyReadoutProps) {
  const band = entropyBand(bits);
  return (
    <div className={`entropy entropy--${band.band}`}>
      <dl className="entropy__facts">
        <div>
          <dt>Entropy</dt>
          <dd className="num">{bits.toFixed(1)} bits</dd>
        </div>
        {facts.map((fact) => (
          <div key={fact.label}>
            <dt>{fact.label}</dt>
            <dd className="num">{fact.value}</dd>
          </div>
        ))}
        <div>
          <dt>Rating</dt>
          <dd className="entropy__band">{band.label}</dd>
        </div>
      </dl>
      <div className="entropy__bar" aria-hidden="true">
        <span style={{ width: `${Math.min(100, (bits / 128) * 100)}%` }} />
      </div>
      <p className="entropy__detail">{band.detail}</p>

      <details className="disclosure">
        <summary>How this is calculated</summary>
        <div className="disclosure__body">
          <p>
            Search-space entropy: the output is one of about{' '}
            <span className="num">10^{searchSpaceLog10.toFixed(1)}</span> equally likely values (
            {poolLabel}).
          </p>
          {breakdown ? (
            <ul className="plain-list">
              {breakdown.map((part) => (
                <li key={part.label}>
                  {part.label}: <span className="num">{part.bits.toFixed(2)} bits</span>
                </li>
              ))}
            </ul>
          ) : null}
          <p>
            This measures the generator, not a password a person picked. It says nothing about where
            the password is stored, whether it is reused, or whether it has leaked.
          </p>
        </div>
      </details>
    </div>
  );
}
