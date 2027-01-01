import { useId, useState } from 'react';
import { Icon } from '../Icon';

interface ComparisonInputProps {
  letter: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  onRemove: () => void;
  canRemove: boolean;
  inputRef: (element: HTMLInputElement | null) => void;
}

export function ComparisonInput({
  letter,
  label,
  value,
  onChange,
  onRemove,
  canRemove,
  inputRef,
}: ComparisonInputProps) {
  const id = useId();
  const [revealed, setRevealed] = useState(false);

  return (
    <li className="compare-input">
      <label htmlFor={id} className="compare-input__letter">
        <span aria-hidden="true">{letter}</span>
        <span className="visually-hidden">{label}</span>
      </label>
      <div className="compare-input__control">
        <input
          ref={inputRef}
          id={id}
          type={revealed ? 'text' : 'password'}
          className="input compare-input__field"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder="Type or paste a candidate"
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="none"
          spellCheck={false}
        />
        <div className="compare-input__buttons">
          <button
            type="button"
            className="field-button"
            onClick={() => onChange('')}
            disabled={!value}
            aria-label={`Clear ${label}`}
            title="Clear"
          >
            <Icon name="x" size={15} />
          </button>
          <button
            type="button"
            className="field-button"
            onClick={() => setRevealed((current) => !current)}
            aria-pressed={revealed}
            aria-label={revealed ? `Hide ${label}` : `Show ${label}`}
            title={revealed ? 'Hide' : 'Show'}
          >
            <Icon name={revealed ? 'eyeOff' : 'eye'} size={16} />
          </button>
        </div>
      </div>
      {canRemove ? (
        <button
          type="button"
          className="icon-button icon-button--small"
          onClick={onRemove}
          aria-label={`Remove ${label}`}
          title="Remove"
        >
          <Icon name="trash" size={15} />
        </button>
      ) : (
        <span className="compare-input__spacer" aria-hidden="true" />
      )}
    </li>
  );
}
