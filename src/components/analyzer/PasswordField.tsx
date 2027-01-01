import { useId, type ReactNode, type RefObject } from 'react';
import { codePointLength } from '../../lib/format';
import { Icon } from '../Icon';
import { Callout } from '../ui/Callout';

interface PasswordFieldProps {
  password: string;
  onPasswordChange: (value: string) => void;
  onClear: () => void;
  inputRef: RefObject<HTMLInputElement | null>;
  revealed: boolean;
  onToggleReveal: () => void;
  autoClear: boolean;
  onAutoClearChange: (value: boolean) => void;
  autoClearMessage: string;
  status: string;
  statusTone: 'idle' | 'working' | 'ready' | 'error';
  error: string | null;
  meter: ReactNode;
  strip: ReactNode;
}

export function PasswordField({
  password,
  onPasswordChange,
  onClear,
  inputRef,
  revealed,
  onToggleReveal,
  autoClear,
  onAutoClearChange,
  autoClearMessage,
  status,
  statusTone,
  error,
  meter,
  strip,
}: PasswordFieldProps) {
  const inputId = useId();
  const helpId = useId();
  const statusId = useId();
  const countId = useId();
  const count = codePointLength(password);

  return (
    <section className="scanner" aria-label="Password to check">
      <div className="scanner__label-row">
        <label htmlFor={inputId} className="scanner__label">
          Password to analyze
        </label>
        <span id={countId} className="scanner__count">
          {count.toLocaleString('en-US')} {count === 1 ? 'character' : 'characters'}
        </span>
      </div>

      <div className="scanner__control" data-revealed={revealed ? 'true' : undefined}>
        <Icon name="key" size={18} className="scanner__icon" />
        <input
          ref={inputRef}
          id={inputId}
          className="scanner__input"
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
        <div className="scanner__buttons">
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
            onClick={onToggleReveal}
            aria-pressed={revealed}
            aria-label={revealed ? 'Hide password' : 'Show password'}
            title={revealed ? 'Hide' : 'Show'}
          >
            <Icon name={revealed ? 'eyeOff' : 'eye'} size={17} />
          </button>
        </div>
      </div>

      {meter}
      {strip}

      <div className="scanner__meta">
        <p
          id={statusId}
          className={`scanner__status scanner__status--${statusTone}`}
          role="status"
          aria-live="polite"
        >
          <Icon name={statusTone === 'error' ? 'alert' : 'offline'} size={14} />
          <span>{status}</span>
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
        <p className="scanner__note" role="status">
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
