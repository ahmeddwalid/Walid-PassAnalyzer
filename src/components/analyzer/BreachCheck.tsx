import { useEffect, useRef, useState } from 'react';
import { BreachCheckError, checkPwnedPassword } from '../../services/breach';
import type { BreachResult } from '../../types';
import { Callout } from '../ui/Callout';

interface BreachCheckProps {
  password: string;
  result: BreachResult | null;
  onResult: (result: BreachResult | null) => void;
}

type CheckStatus = 'idle' | 'loading' | 'done' | 'error';

export function BreachCheck({ password, result, onResult }: BreachCheckProps) {
  const [status, setStatus] = useState<CheckStatus>('idle');
  const [checkedPassword, setCheckedPassword] = useState('');
  const [error, setError] = useState('');
  const requestId = useRef(0);

  useEffect(() => {
    requestId.current += 1;
    return () => {
      requestId.current += 1;
    };
  }, [password]);

  const effectiveStatus: CheckStatus =
    checkedPassword === password || (status === 'loading' && checkedPassword === password)
      ? status
      : 'idle';

  const runCheck = async () => {
    requestId.current += 1;
    const currentRequest = requestId.current;
    setCheckedPassword(password);
    setStatus('loading');
    setError('');
    onResult(null);
    try {
      const next = await checkPwnedPassword(password);
      if (requestId.current !== currentRequest) return;
      onResult(next);
      setStatus('done');
    } catch (caught) {
      if (requestId.current !== currentRequest) return;
      setStatus('error');
      setError(
        caught instanceof BreachCheckError
          ? caught.message
          : 'The breach check failed. No password or full hash was sent.',
      );
    }
  };

  return (
    <section id="breach-check-section" className="tool" aria-labelledby="breach-title">
      <h2 id="breach-title" tabIndex={-1} className="tool__title">
        Check known breaches
      </h2>
      <p className="tool__text">
        Looks the password up in Have I Been Pwned. Only the first 5 characters of its SHA-1 hash
        are sent, and only when you ask.
      </p>

      <div className="tool__actions">
        <button
          type="button"
          className="button"
          onClick={runCheck}
          disabled={password.length === 0 || effectiveStatus === 'loading'}
          aria-busy={effectiveStatus === 'loading'}
        >
          {effectiveStatus === 'loading' ? 'Checking...' : 'Check this password'}
        </button>
      </div>

      <div aria-live="polite">
        {effectiveStatus === 'error' ? (
          <Callout tone="danger" icon="alert" title="The check did not complete">
            {error}
          </Callout>
        ) : null}

        {effectiveStatus === 'done' && result ? (
          result.found ? (
            <Callout tone="danger" icon="alert" title="Found in the breach data">
              Seen {result.count.toLocaleString('en-US')} {result.count === 1 ? 'time' : 'times'}.
              Change it on any account that uses it and turn on MFA or a passkey.
            </Callout>
          ) : (
            <Callout tone="positive" icon="check" title="Not found">
              It is not in the Pwned Passwords data set. That does not prove it is safe: the data
              set is incomplete, and a password can be guessed without ever leaking.
            </Callout>
          )
        ) : null}

        {effectiveStatus === 'done' && !result ? (
          <p className="tool__text">The check finished without a result. Try again.</p>
        ) : null}
      </div>

      <details className="disclosure">
        <summary>What is sent</summary>
        <div className="disclosure__body">
          <p>
            The password is hashed with SHA-1 in this tab. Only the first five hex characters go to{' '}
            <code>api.pwnedpasswords.com/range/&lt;prefix&gt;</code>, with{' '}
            <code>Add-Padding: true</code>. The service returns every hash that starts with them,
            and the match happens here.
          </p>
          <p>
            The service still sees the prefix, your IP address and the time of the request. If that
            is not acceptable, skip this check; everything else stays offline.
          </p>
        </div>
      </details>
    </section>
  );
}
