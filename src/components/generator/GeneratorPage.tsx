import { useRef, useState } from 'react';
import { PageHeader } from '../layout/PageHeader';
import { PasswordGenerator } from './PasswordGenerator';
import { PassphraseGenerator } from './PassphraseGenerator';

type Mode = 'password' | 'passphrase';

export default function GeneratorPage() {
  const [mode, setMode] = useState<Mode>('password');
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const onKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>) => {
    const modes: Mode[] = ['password', 'passphrase'];
    const index = modes.indexOf(mode);
    if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
      event.preventDefault();
      const direction = event.key === 'ArrowRight' ? 1 : -1;
      const nextIndex = (index + direction + modes.length) % modes.length;
      const next = modes[nextIndex];
      if (next) {
        setMode(next);
        tabRefs.current[nextIndex]?.focus();
      }
    }
    if (event.key === 'Home') {
      event.preventDefault();
      setMode('password');
      tabRefs.current[0]?.focus();
    }
    if (event.key === 'End') {
      event.preventDefault();
      setMode('passphrase');
      tabRefs.current[1]?.focus();
    }
  };

  return (
    <div className="page page--generator">
      <PageHeader
        icon="generate"
        title="Generate a password"
        description="Random passwords and passphrases from your browser's cryptographic random source. Nothing is stored or sent."
        actions={
          <div className="tabs" role="tablist" aria-label="Generator type">
            <button
              ref={(element) => {
                tabRefs.current[0] = element;
              }}
              type="button"
              role="tab"
              id="tab-password"
              aria-selected={mode === 'password'}
              aria-controls="panel-password"
              tabIndex={mode === 'password' ? 0 : -1}
              onClick={() => setMode('password')}
              onKeyDown={onKeyDown}
              className="tabs__tab"
            >
              Random password
            </button>
            <button
              ref={(element) => {
                tabRefs.current[1] = element;
              }}
              type="button"
              role="tab"
              id="tab-passphrase"
              aria-selected={mode === 'passphrase'}
              aria-controls="panel-passphrase"
              tabIndex={mode === 'passphrase' ? 0 : -1}
              onClick={() => setMode('passphrase')}
              onKeyDown={onKeyDown}
              className="tabs__tab"
            >
              Passphrase
            </button>
          </div>
        }
      />

      <div
        role="tabpanel"
        id="panel-password"
        aria-labelledby="tab-password"
        hidden={mode !== 'password'}
      >
        {mode === 'password' ? <PasswordGenerator /> : null}
      </div>
      <div
        role="tabpanel"
        id="panel-passphrase"
        aria-labelledby="tab-passphrase"
        hidden={mode !== 'passphrase'}
      >
        {mode === 'passphrase' ? <PassphraseGenerator /> : null}
      </div>
    </div>
  );
}
