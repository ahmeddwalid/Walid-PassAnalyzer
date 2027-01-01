import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { PASSPHRASE_MAX_WORDS, PASSPHRASE_MIN_WORDS } from '../../constants';
import { useDictionaries } from '../../contexts/DictionaryContext';
import { formatNumber } from '../../lib/format';
import {
  generatePassphrase,
  GeneratorConfigurationError,
  SecureRandomUnavailableError,
  WORD_LISTS,
  WordListUnavailableError,
} from '../../services/crypto';
import type {
  PassphraseGenerationResult,
  PassphraseGeneratorConfig,
  PassphraseWordListId,
} from '../../types';
import { Callout } from '../ui/Callout';
import { EntropyReadout } from './EntropyReadout';
import { GeneratorOutput } from './GeneratorOutput';

const DEFAULT_CONFIG: PassphraseGeneratorConfig = {
  wordCount: 6,
  wordList: 'eff-large',
  customWords: [],
  separator: '-',
  capitalization: 'none',
  includeNumber: false,
};

function messageFor(error: unknown): string {
  if (error instanceof SecureRandomUnavailableError) return error.message;
  if (error instanceof GeneratorConfigurationError) return error.message;
  if (error instanceof WordListUnavailableError) return error.message;
  return 'The passphrase could not be generated. No weaker fallback was used.';
}

const SEPARATORS = [
  { value: '-', label: 'Hyphen', sample: '-' },
  { value: ' ', label: 'Space', sample: '␣' },
  { value: '.', label: 'Period', sample: '.' },
  { value: '_', label: 'Underscore', sample: '_' },
];

export function PassphraseGenerator() {
  const { dictionaries } = useDictionaries();
  const customDictionaries = useMemo(
    () => dictionaries.filter((dictionary) => dictionary.enabled),
    [dictionaries],
  );
  const [config, setConfig] = useState<PassphraseGeneratorConfig>(DEFAULT_CONFIG);
  const [customDictionaryId, setCustomDictionaryId] = useState('');
  const [result, setResult] = useState<PassphraseGenerationResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const requestId = useRef(0);
  const generatedOnce = useRef(false);

  const effectiveCustomId = customDictionaryId || customDictionaries[0]?.id || '';
  const selectedCustom = customDictionaries.find(
    (dictionary) => dictionary.id === effectiveCustomId,
  );

  const selectedWordList = config.wordList;
  const selectedMeta =
    selectedWordList === 'custom'
      ? null
      : WORD_LISTS[selectedWordList as Exclude<PassphraseWordListId, 'custom'>];

  const generateWith = useCallback(
    async (nextConfig: PassphraseGeneratorConfig, nextCustomId: string) => {
      requestId.current += 1;
      const currentRequest = requestId.current;
      setLoading(true);
      setError(null);
      try {
        const custom =
          nextConfig.wordList === 'custom'
            ? (customDictionaries.find((dictionary) => dictionary.id === nextCustomId) ??
              customDictionaries[0])
            : null;
        const customWords = custom?.words ?? [];
        const next = await generatePassphrase({
          ...nextConfig,
          customWords,
        });
        if (requestId.current !== currentRequest) return;
        setResult(next);
      } catch (caught) {
        if (requestId.current !== currentRequest) return;
        setResult(null);
        setError(messageFor(caught));
      } finally {
        if (requestId.current === currentRequest) setLoading(false);
      }
    },
    [customDictionaries],
  );

  const missingCustom = config.wordList === 'custom' && customDictionaries.length === 0;

  useEffect(() => {
    if (generatedOnce.current) return;
    generatedOnce.current = true;
    void generateWith(DEFAULT_CONFIG, '');
  }, [generateWith]);

  // Regenerate on every change so the output always matches the settings.
  const update = (patch: Partial<PassphraseGeneratorConfig>) => {
    const next = { ...config, ...patch };
    setConfig(next);
    if (next.wordList !== 'custom' || customDictionaries.length > 0) {
      void generateWith(next, effectiveCustomId);
    }
  };

  const selectCustomDictionary = (id: string) => {
    setCustomDictionaryId(id);
    void generateWith(config, id);
  };

  const handleGenerate = () => {
    void generateWith(config, effectiveCustomId);
  };

  const wordListOptions: Array<{ id: PassphraseWordListId; label: string }> = [
    { id: 'eff-large', label: 'EFF large list, 7,776 words' },
    { id: 'eff-short', label: 'EFF short list, 1,296 words' },
    ...customDictionaries.map((dictionary) => ({
      id: 'custom' as const,
      label: `${dictionary.name}, ${formatNumber(dictionary.words.length)} words`,
    })),
  ];

  // A select cannot hold duplicate custom values. Custom dictionaries share the
  // "custom" value, so the dictionary selector below appears when it is active.
  const uniqueWordListOptions = Array.from(
    new Map(wordListOptions.map((option) => [option.id, option])).values(),
  );

  const presetSeparator = SEPARATORS.some((separator) => separator.value === config.separator);

  return (
    <div className="generator">
      <GeneratorOutput
        value={result?.value ?? ''}
        label="Generated passphrase"
        loading={loading}
        error={error}
        canRegenerate={!missingCustom}
        onRegenerate={handleGenerate}
      >
        {result ? (
          <>
            <EntropyReadout
              bits={result.entropyBits}
              searchSpaceLog10={result.entropyBits / Math.log2(10)}
              poolLabel={`${result.wordCount} words, each drawn from ${formatNumber(result.listSize)} in ${result.wordListName}`}
              facts={[
                { label: 'Words', value: String(result.wordCount) },
                { label: 'Length', value: String(Array.from(result.value).length) },
              ]}
              breakdown={[
                { label: `${result.wordCount} words`, bits: result.breakdown.words },
                ...(result.breakdown.capitalization > 0
                  ? [{ label: 'Random capitalization', bits: result.breakdown.capitalization }]
                  : []),
                ...(result.breakdown.number > 0
                  ? [{ label: 'Two-digit number', bits: result.breakdown.number }]
                  : []),
              ]}
            />
            {result.warnings.length > 0 ? (
              <ul className="plain-list output__warnings">
                {result.warnings.map((warning) => (
                  <li key={warning}>{warning}</li>
                ))}
              </ul>
            ) : null}
          </>
        ) : null}
      </GeneratorOutput>

      <section className="settings" aria-labelledby="passphrase-settings-title">
        <h2 id="passphrase-settings-title" className="settings__title">
          Settings
        </h2>

        <div className="settings__grid">
          <div className="settings__column">
            <div className="field">
              <div className="field__row">
                <label htmlFor="word-count" className="field__label">
                  Words
                </label>
                <span className="field__value num">{config.wordCount}</span>
              </div>
              <input
                id="word-count"
                type="range"
                min={PASSPHRASE_MIN_WORDS}
                max={PASSPHRASE_MAX_WORDS}
                value={config.wordCount}
                onChange={(event) => update({ wordCount: Number(event.target.value) })}
                aria-label="Passphrase word count"
                className="range"
              />
              <div className="range__ends num" aria-hidden="true">
                <span>{PASSPHRASE_MIN_WORDS}</span>
                <span>{PASSPHRASE_MAX_WORDS}</span>
              </div>
              <p className="field__hint">
                Six words is a good default. Each extra word helps more than any other option.
              </p>
            </div>

            <div className="field">
              <label className="field__label" htmlFor="word-list">
                Word list
              </label>
              <select
                id="word-list"
                className="input select"
                value={config.wordList}
                onChange={(event) =>
                  update({ wordList: event.target.value as PassphraseWordListId })
                }
              >
                {uniqueWordListOptions.map((option) => (
                  <option key={option.id} value={option.id}>
                    {option.label}
                  </option>
                ))}
              </select>
              {selectedMeta ? <p className="field__hint">{selectedMeta.description}</p> : null}
            </div>

            {config.wordList === 'custom' && customDictionaries.length > 0 ? (
              <div className="field">
                <label className="field__label" htmlFor="custom-list">
                  Your list
                </label>
                <select
                  id="custom-list"
                  className="input select"
                  value={effectiveCustomId}
                  onChange={(event) => selectCustomDictionary(event.target.value)}
                >
                  {customDictionaries.map((dictionary) => (
                    <option key={dictionary.id} value={dictionary.id}>
                      {dictionary.name}, {formatNumber(dictionary.words.length)} words
                    </option>
                  ))}
                </select>
                {selectedCustom ? (
                  <p className="field__hint">
                    Each word adds {Math.log2(selectedCustom.words.length).toFixed(1)} bits. A short
                    list is much weaker than the EFF lists.
                  </p>
                ) : null}
              </div>
            ) : null}
            {missingCustom ? (
              <Callout tone="warning" icon="alert" title="No word list is turned on">
                Import one on the Dictionaries page, or pick an EFF list.
              </Callout>
            ) : null}
          </div>

          <div className="settings__column">
            <fieldset className="field">
              <legend className="field__label">Separator</legend>
              <div className="segmented segmented--small" role="group" aria-label="Word separator">
                {SEPARATORS.map((separator) => (
                  <button
                    key={separator.label}
                    type="button"
                    className="segmented__item"
                    aria-pressed={config.separator === separator.value}
                    onClick={() => update({ separator: separator.value })}
                  >
                    {separator.label}
                  </button>
                ))}
              </div>
              <label className="field__sublabel" htmlFor="custom-separator">
                Or type your own
              </label>
              <input
                id="custom-separator"
                className="input input--short"
                type="text"
                maxLength={8}
                value={presetSeparator ? '' : config.separator}
                onChange={(event) => update({ separator: event.target.value })}
                placeholder="None"
              />
            </fieldset>

            <div className="field">
              <label className="field__label" htmlFor="capitalization">
                Capitalization
              </label>
              <select
                id="capitalization"
                className="input select"
                value={config.capitalization}
                onChange={(event) =>
                  update({
                    capitalization: event.target
                      .value as PassphraseGeneratorConfig['capitalization'],
                  })
                }
              >
                <option value="none">None</option>
                <option value="first">First word</option>
                <option value="all">Every word</option>
                <option value="random">Random, per word</option>
              </select>
              <p className="field__hint">
                A fixed rule adds nothing an attacker does not already assume. Random case adds a
                little, at the cost of being harder to remember.
              </p>
            </div>

            <label className="checkbox">
              <input
                type="checkbox"
                checked={config.includeNumber}
                onChange={(event) => update({ includeNumber: event.target.checked })}
              />
              <span className="checkbox__text">
                Add a two-digit number
                <span className="checkbox__hint">For sites that insist on a digit</span>
              </span>
            </label>
          </div>
        </div>
      </section>

      <details className="disclosure disclosure--section">
        <summary>Why passphrases work</summary>
        <div className="disclosure__body">
          <p>
            Words picked at random from a large list are both strong and easy to remember. Six words
            from the EFF large list give about 77.5 bits from the words alone. Each word is drawn
            independently with <code>crypto.getRandomValues</code>.
          </p>
          <p>
            Capitalization rules and a number on the end add very little. If you want more strength,
            add another word.
          </p>
        </div>
      </details>
    </div>
  );
}
