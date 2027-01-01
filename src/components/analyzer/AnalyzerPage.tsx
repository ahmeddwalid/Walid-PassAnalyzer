import { useCallback, useEffect, useRef, useState } from 'react';
import { ANALYSIS_DEBOUNCE_MS } from '../../constants';
import { useDictionaries } from '../../contexts/DictionaryContext';
import { useDebouncedVersionedValue } from '../../hooks/useDebouncedValue';
import { readAutoClear, persistAutoClear } from '../../lib/preferences';
import {
  AnalysisError,
  analyzePassword,
  isAnalyzerReady,
  loadAnalyzer,
} from '../../services/analysis';
import type { AnalysisResult, BreachResult } from '../../types';
import { PageHeader } from '../layout/PageHeader';
import { buildVerdict } from '../../lib/verdict';
import { PatternStrip } from './PatternStrip';
import { StrengthMeter } from './StrengthMeter';
import { AnalyzerEmptyState } from './AnalyzerEmptyState';
import { AssessmentSummary } from './AssessmentSummary';
import { AttackSpectrum } from './AttackSpectrum';
import { BreachCheck } from './BreachCheck';
import { ExportReport } from './ExportReport';
import { PasswordField } from './PasswordField';
import { PatternFindings } from './PatternFindings';
import { Recommendations } from './Recommendations';

const AUTO_CLEAR_DELAY_MS = 5 * 60 * 1000;

export default function AnalyzerPage() {
  const { dictionaries } = useDictionaries();
  const [password, setPassword] = useState('');
  const [inputVersion, setInputVersion] = useState(0);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [analyzedVersion, setAnalyzedVersion] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [analyzerReady, setAnalyzerReady] = useState(isAnalyzerReady);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [breach, setBreach] = useState<BreachResult | null>(null);
  const [autoClear, setAutoClear] = useState(readAutoClear);
  const [autoClearMessage, setAutoClearMessage] = useState('');
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [revealed, setRevealed] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const debounced = useDebouncedVersionedValue(password, inputVersion, ANALYSIS_DEBOUNCE_MS);
  const isStale = password.length > 0 && inputVersion !== analyzedVersion;

  useEffect(() => {
    const timer = window.setTimeout(() => {
      loadAnalyzer()
        .then(() => setAnalyzerReady(true))
        .catch((caught) => {
          setLoadError(
            caught instanceof AnalysisError
              ? caught.message
              : 'The local strength model could not be loaded.',
          );
        });
    }, 120);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!analyzerReady || debounced.value.length === 0) return;
    // The model runs in a worker. The cancellation flag prevents a late result
    // from overwriting a newer candidate after the debounce has moved on.
    let cancelled = false;
    const timer = window.setTimeout(() => {
      void (async () => {
        try {
          const next = await analyzePassword(debounced.value, dictionaries);
          if (cancelled) return;
          setResult(next);
          setAnalyzedVersion(debounced.version);
          setError(null);
        } catch (caught) {
          if (cancelled) return;
          setResult(null);
          setError(
            caught instanceof AnalysisError
              ? caught.message
              : 'The local assessment could not complete. The candidate was not logged or transmitted.',
          );
        }
      })();
    }, 0);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [debounced, analyzerReady, dictionaries]);

  useEffect(() => {
    persistAutoClear(autoClear);
  }, [autoClear]);

  useEffect(() => {
    if (!autoClear || password.length === 0) return;
    const timer = window.setTimeout(() => {
      setPassword('');
      setInputVersion((version) => version + 1);
      setResult(null);
      setBreach(null);
      setAutoClearMessage('Candidate cleared after five minutes of inactivity.');
    }, AUTO_CLEAR_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, [autoClear, password]);

  const handlePasswordChange = useCallback((value: string) => {
    setPassword(value);
    setInputVersion((version) => version + 1);
    if (value.length === 0) {
      setResult(null);
      setDetailsOpen(false);
    }
    setBreach(null);
    setError(null);
    setAutoClearMessage('');
  }, []);

  const handleClear = useCallback(() => {
    setPassword('');
    setInputVersion((version) => version + 1);
    setResult(null);
    setDetailsOpen(false);
    setBreach(null);
    setError(null);
    setAutoClearMessage('');
  }, []);

  const handleExample = useCallback(
    (value: string) => {
      handlePasswordChange(value);
      window.requestAnimationFrame(() => inputRef.current?.focus());
    },
    [handlePasswordChange],
  );

  const handleAutoClearChange = useCallback((enabled: boolean) => {
    setAutoClear(enabled);
    setAutoClearMessage('');
  }, []);

  const statusTone: 'idle' | 'working' | 'ready' | 'error' =
    loadError || error
      ? 'error'
      : !analyzerReady || isStale
        ? 'working'
        : password.length === 0
          ? 'idle'
          : 'ready';

  const status = loadError
    ? loadError
    : !analyzerReady
      ? 'Loading the strength model...'
      : error
        ? 'Assessment failed. The candidate was not logged or transmitted.'
        : password.length === 0
          ? 'Nothing typed yet.'
          : isStale
            ? 'Updating...'
            : result
              ? `Checked on this device in ${result.calcTimeMs.toLocaleString('en-US')} ms. Nothing was sent.`
              : 'Ready.';

  const showResult = Boolean(result) && password.length > 0 && !error && !loadError;
  const verdict = showResult && result ? buildVerdict(result) : null;
  const meterTier = verdict ? (breach?.found ? 0 : verdict.tier) : null;
  const meterLabel =
    password.length === 0
      ? 'Waiting for input'
      : verdict
        ? breach?.found
          ? 'Breached'
          : verdict.label
        : loadError || error
          ? 'Unavailable'
          : 'Checking';

  return (
    <div className="page page--analyzer">
      <PageHeader
        icon="analyze"
        title="Check a password"
        description="See how fast it could be cracked, which parts give it away, and how to fix it. Everything runs in your browser."
      />

      <PasswordField
        password={password}
        onPasswordChange={handlePasswordChange}
        onClear={handleClear}
        inputRef={inputRef}
        revealed={revealed}
        onToggleReveal={() => setRevealed((value) => !value)}
        autoClear={autoClear}
        onAutoClearChange={handleAutoClearChange}
        autoClearMessage={autoClearMessage}
        status={status}
        statusTone={statusTone}
        error={loadError ? null : error}
        meter={<StrengthMeter tier={meterTier} label={meterLabel} busy={isStale} />}
        strip={
          showResult && result ? (
            <PatternStrip password={password} patterns={result.patterns} revealed={revealed} />
          ) : null
        }
      />

      {password.length === 0 ? <AnalyzerEmptyState onLoadExample={handleExample} /> : null}

      {showResult && result ? (
        <div className={`results${isStale ? ' is-stale' : ''}`} aria-busy={isStale}>
          <AssessmentSummary
            result={result}
            breach={breach}
            detailsOpen={detailsOpen}
            onToggleDetails={() => setDetailsOpen((open) => !open)}
          />

          {!isStale ? (
            <div className="result-tools">
              <BreachCheck password={password} result={breach} onResult={setBreach} />
              <ExportReport result={result} breach={breach} disabled={isStale} />
            </div>
          ) : null}

          <div id="detailed-analysis" className="details" hidden={!detailsOpen}>
            <PatternFindings result={result} />
            <AttackSpectrum />
            <Recommendations result={result} />
          </div>
        </div>
      ) : null}
    </div>
  );
}
