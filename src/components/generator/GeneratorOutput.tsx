import { useState, type ReactNode } from 'react';
import { Icon } from '../Icon';
import { CopyButton } from '../ui/CopyButton';
import { Callout } from '../ui/Callout';

interface GeneratorOutputProps {
  value: string;
  label: string;
  onRegenerate: () => void;
  canRegenerate?: boolean;
  error?: string | null;
  loading?: boolean;
  children?: ReactNode;
}

export function GeneratorOutput({
  value,
  label,
  onRegenerate,
  canRegenerate = true,
  error = null,
  loading = false,
  children,
}: GeneratorOutputProps) {
  const [revealed, setRevealed] = useState(true);
  const hiddenValue = '•'.repeat(Math.min(Array.from(value).length, 42));

  return (
    <section className="output" aria-labelledby="generator-output-title">
      <h2 id="generator-output-title" className="visually-hidden">
        {label}
      </h2>

      <div className="output__value" data-hidden={!revealed ? 'true' : undefined}>
        <code className="secret" aria-hidden={!revealed}>
          {revealed ? value : hiddenValue}
        </code>
        {!revealed ? (
          <span className="visually-hidden">The value is hidden. Use Show to read it.</span>
        ) : null}
      </div>

      <div className="output__actions">
        <CopyButton value={value} label="Copy" disabled={!value || loading} primary />
        <button
          type="button"
          className="button"
          onClick={onRegenerate}
          disabled={loading || !canRegenerate}
        >
          <Icon name="refresh" size={15} />
          Regenerate
        </button>
        <button
          type="button"
          className="button button--quiet"
          onClick={() => setRevealed((current) => !current)}
          aria-pressed={!revealed}
          disabled={!value}
        >
          <Icon name={revealed ? 'eyeOff' : 'eye'} size={15} />
          {revealed ? 'Hide' : 'Show'}
        </button>
      </div>

      {loading ? (
        <p className="output__status" role="status">
          Loading the word list...
        </p>
      ) : null}

      {error ? (
        <Callout tone="danger" icon="alert" title="Could not generate">
          {error}
        </Callout>
      ) : null}

      {children ? <div className="output__facts">{children}</div> : null}
    </section>
  );
}
