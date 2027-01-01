import { useId, useState, type RefObject } from 'react';
import { codePointLength } from '../../lib/format';
import { Icon } from '../Icon';
import { Callout } from '../ui/Callout';

interface PasswordFieldProps {
  password: string;
  onPasswordChange: (value: string) => void;
  onClear: () => void;
  inputRef: RefObject<HTMLInputElement | null>;
  autoClear: boolean;
  onAutoClearChange: (value: boolean) => void;
  autoClearMessage: string;
  status: string;
  statusTone: 'idle' | 'working' | 'ready' | 'error';
  error: string | null;
}

export function PasswordField({
  password,
  onPasswordChange,
  onClear,
  inputRef,
  autoClear,
  onAutoClearChange,
  autoClearMessage,
  status,
  statusTone,
  error,
}: PasswordFieldProps) {
  const [revealed, setRevealed] = useState(false);
  const inputId = useId();
  const helpId = useId();
  const statusId = useId();
  const countId = useId();
  const count = codePointLength(password);

  return (
    <section className="entry" aria-label="Password to check">
      <div className="entry__label-row">
        <label htmlFor={inputId} className="entry__label">
          Password to analyze
        </label>
        <span id={countId} className="entry__count num">
          {count.toLocaleString('en-US')} {count === 1 ? 'character' : 'characters'}
        </span>
      </div>

      <div className="entry__control" data-revealed={revealed ? 'true' : undefined}>
        <input
          ref={inputRef}
          id={inputId}
          className="entry__input"
          type={revealed ? 'text' : 'password'}
          value={password}
          onChange={(event) => onPasswordChange(event.target.value)}
          aria-describedby={`${helpId} ${countId} ${statusId}`}
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="none"
          spellCheck={false}
          inputMode="text"
          placeholder="Type or paste a password"
        />
        <div className="entry__buttons">
          <button
            type="button"
            className="field-button"
            onClick={() => {
              onClear();
              inputRef.current?.focus();
            }}
            disabled={password.length === 0}
            aria-label="Clear password field"
            title="Clear"
          >
            <Icon name="x" size={17} />
          </button>
          <button
            type="button"
            className="field-button"
            onClick={() => setRevealed((value) => !value)}
            aria-pressed={revealed}
            aria-label={revealed ? 'Hide password' : 'Show password'}
            title={revealed ? 'Hide' : 'Show'}
          >
            <Icon name={revealed ? 'eyeOff' : 'eye'} size={17} />
          </button>
        </div>
      </div>

      <div className="entry__meta">
        <p
          id={statusId}
          className={`entry__status entry__status--${statusTone}`}
          role="status"
          aria-live="polite"
        >
          {status}
        </p>

        <span id={helpId} className="visually-hidden">
          Spaces and Unicode characters are preserved exactly as typed.
        </span>

        <label
          className="checkbox checkbox--small"
          title="Only this setting is saved in your browser, never the password."
        >
          <input
            type="checkbox"
            checked={autoClear}
            onChange={(event) => onAutoClearChange(event.target.checked)}
          />
          <span>Clear after 5 minutes idle</span>
        </label>
      </div>

      {autoClearMessage ? (
        <p className="entry__note" role="status">
          {autoClearMessage}
        </p>
      ) : null}

      {error ? (
        <Callout tone="danger" icon="alert" title="Unable to analyze">
          {error}
        </Callout>
      ) : null}
    </section>
  );
}
