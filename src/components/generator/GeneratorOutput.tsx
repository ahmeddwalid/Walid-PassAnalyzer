import { useState, type ReactNode } from 'react';
import { Icon } from '../Icon';
import { CopyButton } from '../ui/CopyButton';
import { Callout } from '../ui/Callout';

function characterClass(character: string, separator: string | undefined): string {
  if (separator !== undefined && separator.length > 0 && separator.includes(character)) {
    return 'ch ch--sep';
  }
  if (/[0-9]/.test(character)) return 'ch ch--digit';
  if (/[A-Za-z]/.test(character)) return 'ch';
  if (character === ' ') return 'ch ch--space';
  return 'ch ch--symbol';
}

interface GeneratorOutputProps {
  value: string;
  label: string;
  onRegenerate: () => void;
  canRegenerate?: boolean;
  error?: string | null;
  loading?: boolean;
  children?: ReactNode;
  /** For passphrases: characters shown muted as word separators. */
  separator?: string;
}

export function GeneratorOutput({
  value,
  label,
  onRegenerate,
  canRegenerate = true,
  error = null,
  loading = false,
  children,
  separator,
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
          {revealed
            ? Array.from(value).map((character, index) => (
                <span key={index} className={characterClass(character, separator)}>
                  {character}
                </span>
              ))
            : hiddenValue}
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
