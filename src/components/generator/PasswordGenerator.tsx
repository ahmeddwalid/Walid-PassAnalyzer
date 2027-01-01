import { useMemo, useState } from 'react';
import {
  DEFAULT_PASSWORD_CONFIG,
  PASSWORD_MAX_LENGTH,
  PASSWORD_MIN_LENGTH,
  PASSWORD_PRESETS,
  SYMBOL_POOL,
} from '../../constants';
import { formatPoolSize } from '../../lib/format';
import {
  generatePassword,
  GeneratorConfigurationError,
  SecureRandomUnavailableError,
  validatePasswordConfig,
} from '../../services/crypto';
import type {
  PasswordGenerationResult,
  PasswordGeneratorConfig,
  PasswordPreset,
} from '../../types';
import { Icon } from '../Icon';
import { Callout } from '../ui/Callout';
import { EntropyReadout } from './EntropyReadout';
import { GeneratorOutput } from './GeneratorOutput';

type PresetKey = Exclude<PasswordPreset, 'custom'>;

const CLASS_ROWS: Array<{
  key: keyof Pick<
    PasswordGeneratorConfig,
    'includeLowercase' | 'includeUppercase' | 'includeDigits' | 'includeSymbols' | 'includeSpace'
  >;
  label: string;
  sample: string;
  short: string;
  count: string;
}> = [
  { key: 'includeLowercase', label: 'Lowercase', sample: 'a to z', short: 'abc', count: '26' },
  { key: 'includeUppercase', label: 'Uppercase', sample: 'A to Z', short: 'ABC', count: '26' },
  { key: 'includeDigits', label: 'Digits', sample: '0 to 9', short: '123', count: '10' },
  {
    key: 'includeSymbols',
    label: 'Symbols',
    sample: SYMBOL_POOL,
    short: '#$&',
    count: String(SYMBOL_POOL.length),
  },
  {
    key: 'includeSpace',
    label: 'Spaces',
    sample: 'The space character',
    short: '\u2423',
    count: '1',
  },
];

function errorMessage(error: unknown): string {
  if (error instanceof SecureRandomUnavailableError) return error.message;
  if (error instanceof GeneratorConfigurationError) return error.message;
  return 'The password could not be generated. No weaker fallback was used.';
}

function attempt(config: PasswordGeneratorConfig): {
  result: PasswordGenerationResult | null;
  error: string | null;
} {
  try {
    return { result: generatePassword(config), error: null };
  } catch (caught) {
    return { result: null, error: errorMessage(caught) };
  }
}

export function PasswordGenerator() {
  const [config, setConfig] = useState<PasswordGeneratorConfig>({
    ...DEFAULT_PASSWORD_CONFIG,
  });
  const [preset, setPreset] = useState<PasswordPreset>('recommended');
  const [outcome, setOutcome] = useState(() => attempt(DEFAULT_PASSWORD_CONFIG));
  const { result, error } = outcome;

  const validationErrors = useMemo(() => validatePasswordConfig(config), [config]);
  const valid = validationErrors.length === 0;

  // Every valid change produces a fresh value, so the output always matches the
  // settings on screen. An invalid configuration keeps the last value and says why.
  const applyConfig = (next: PasswordGeneratorConfig, nextPreset: PasswordPreset) => {
    setConfig(next);
    setPreset(nextPreset);
    if (validatePasswordConfig(next).length === 0) setOutcome(attempt(next));
  };

  const updateConfig = (patch: Partial<PasswordGeneratorConfig>) => {
    applyConfig({ ...config, ...patch }, 'custom');
  };

  const applyPreset = (key: PresetKey) => {
    applyConfig({ ...PASSWORD_PRESETS[key].config }, key);
  };

  const handleRegenerate = () => {
    if (valid) setOutcome(attempt(config));
  };

  return (
    <div className="gen">
      <div className="gen__main">
        <GeneratorOutput
          value={result?.value ?? ''}
          label="Generated password"
          error={error}
          canRegenerate={valid}
          onRegenerate={handleRegenerate}
        >
          {result ? (
            <EntropyReadout
              bits={result.entropyBits}
              searchSpaceLog10={result.searchSpaceLog10}
              poolLabel={`drawn from a pool of ${formatPoolSize(result.poolSize)} characters`}
              facts={[
                { label: 'Length', value: String(Array.from(result.value).length) },
                { label: 'Character pool', value: formatPoolSize(result.poolSize) },
              ]}
            />
          ) : null}
        </GeneratorOutput>
        <details className="disclosure disclosure--section">
          <summary>How passwords are generated</summary>
          <div className="disclosure__body">
            <p>
              Each password comes from <code>crypto.getRandomValues</code>, the browser's
              cryptographic random source. The generator counts exactly how many strings meet your
              settings, then picks one of them with a single uniform draw. Every allowed password is
              equally likely: there is no modulo bias, no rounding, and no retry loop that skews the
              result toward some characters.
            </p>
            <p>
              If secure randomness is not available, generation stops with an error instead of
              falling back to <code>Math.random</code>.
            </p>
            <p>
              Copying uses your system clipboard. Clipboard history and sync are controlled by your
              device, not by this page.
            </p>
          </div>
        </details>
      </div>

      <section className="settings" aria-labelledby="password-settings-title">
        <h2 id="password-settings-title" className="settings__title">
          Settings
        </h2>

        <div className="settings__body">
          <fieldset className="field">
            <legend className="field__label">Preset</legend>
            <div className="choice-list" role="group" aria-label="Password presets">
              {(Object.keys(PASSWORD_PRESETS) as PresetKey[]).map((key) => {
                const item = PASSWORD_PRESETS[key];
                return (
                  <button
                    key={key}
                    type="button"
                    className="choice"
                    aria-pressed={preset === key}
                    onClick={() => applyPreset(key)}
                  >
                    <span className="choice__name">{item.name}</span>
                    <span className="choice__detail">{item.description}</span>
                  </button>
                );
              })}
            </div>
          </fieldset>

          <div className="field">
            <div className="field__row">
              <label htmlFor="password-length" className="field__label">
                Length
              </label>
              <input
                id="password-length"
                className="input input--number"
                type="number"
                min={PASSWORD_MIN_LENGTH}
                max={PASSWORD_MAX_LENGTH}
                value={config.length}
                onChange={(event) => {
                  const next = Number(event.target.value);
                  updateConfig({
                    length: Number.isFinite(next) ? next : PASSWORD_MIN_LENGTH,
                  });
                }}
              />
            </div>
            <input
              type="range"
              min={PASSWORD_MIN_LENGTH}
              max={PASSWORD_MAX_LENGTH}
              value={config.length}
              onChange={(event) => updateConfig({ length: Number(event.target.value) })}
              aria-label="Password length"
              className="range"
            />
            <div className="range__ends num" aria-hidden="true">
              <span>{PASSWORD_MIN_LENGTH}</span>
              <span>{PASSWORD_MAX_LENGTH}</span>
            </div>
          </div>

          <fieldset className="field">
            <legend className="field__label">Characters</legend>
            <div className="chips">
              {CLASS_ROWS.map((row) => (
                <label key={row.key} className="chip" title={row.sample}>
                  <input
                    type="checkbox"
                    className="chip__input"
                    checked={config[row.key]}
                    onChange={(event) => updateConfig({ [row.key]: event.target.checked })}
                  />
                  <Icon name="check" size={13} className="chip__check" />
                  <span className="chip__label">{row.label}</span>
                  <span className="chip__sample" aria-hidden="true">
                    {row.short}
                  </span>
                </label>
              ))}
            </div>
          </fieldset>

          <details className="disclosure">
            <summary>More options</summary>
            <div className="disclosure__body">
              <label className="checkbox">
                <input
                  type="checkbox"
                  checked={config.excludeSimilar}
                  onChange={(event) => updateConfig({ excludeSimilar: event.target.checked })}
                />
                <span className="checkbox__text">
                  Leave out look-alikes
                  <span className="checkbox__hint">I l 1 L o 0 O</span>
                </span>
              </label>
              <label className="checkbox">
                <input
                  type="checkbox"
                  checked={config.excludeAmbiguous}
                  onChange={(event) => updateConfig({ excludeAmbiguous: event.target.checked })}
                />
                <span className="checkbox__text">
                  Leave out brackets and quotes
                  <span className="checkbox__hint">Easier to type on phones</span>
                </span>
              </label>
              <div className="field">
                <label className="field__label" htmlFor="extra-characters">
                  Also allow
                </label>
                <input
                  id="extra-characters"
                  className="input"
                  type="text"
                  maxLength={128}
                  value={config.customCharacters}
                  onChange={(event) => updateConfig({ customCharacters: event.target.value })}
                  placeholder="For example ~`|"
                />
                <p className="field__hint">Added to the pool, but not required to appear.</p>
              </div>
              <div className="field">
                <label className="field__label" htmlFor="excluded-characters">
                  Never use
                </label>
                <input
                  id="excluded-characters"
                  className="input"
                  type="text"
                  maxLength={128}
                  value={config.excludeCharacters}
                  onChange={(event) => updateConfig({ excludeCharacters: event.target.value })}
                  placeholder="Characters a site rejects"
                />
              </div>
            </div>
          </details>
        </div>

        {!valid ? (
          <Callout tone="warning" icon="alert" title="These settings cannot produce a password">
            <ul className="plain-list">
              {validationErrors.map((validationError) => (
                <li key={validationError}>{validationError}</li>
              ))}
            </ul>
          </Callout>
        ) : null}
      </section>
    </div>
  );
}
