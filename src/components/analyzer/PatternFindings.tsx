/* eslint-disable react-refresh/only-export-components */
import { formatGuesses, formatPowerOfTen } from '../../lib/format';
import type { AnalysisResult, PatternKind } from '../../types';
import { Icon } from '../Icon';

export const PATTERN_LABELS: Record<PatternKind, string> = {
  dictionary: 'Common word',
  spatial: 'Keyboard pattern',
  repeat: 'Repetition',
  sequence: 'Sequence',
  regex: 'Predictable format',
  date: 'Date pattern',
  bruteforce: 'Unmatched characters',
  unknown: 'Other pattern',
};

interface PatternMapProps {
  result: AnalysisResult;
}

export function PatternMap({ result }: PatternMapProps) {
  const total = Math.max(
    result.codePointLength,
    result.patterns.reduce((sum, pattern) => sum + pattern.length, 0),
    1,
  );
  const presentKinds = Array.from(new Set(result.patterns.map((pattern) => pattern.kind)));

  return (
    <div className="pattern-map">
      <div className="pattern-map__bar" aria-hidden="true">
        {result.patterns.length === 0 ? (
          <span className="pattern-map__segment pattern--unknown" style={{ width: '100%' }} />
        ) : (
          result.patterns.map((pattern, index) => (
            <span
              key={`${pattern.kind}-${pattern.start}-${index}`}
              className={`pattern-map__segment pattern--${pattern.kind}`}
              style={{ width: `${Math.max(2, (pattern.length / total) * 100)}%` }}
            />
          ))
        )}
      </div>
      <div className="pattern-map__legend">
        {presentKinds.length === 0 ? (
          <span>No pattern map available</span>
        ) : (
          presentKinds.map((kind) => (
            <span key={kind} className="pattern-map__key">
              <span className={`swatch pattern--${kind}`} aria-hidden="true" />
              {PATTERN_LABELS[kind]}
            </span>
          ))
        )}
      </div>
    </div>
  );
}

interface PatternFindingsProps {
  result: AnalysisResult;
}

export function PatternFindings({ result }: PatternFindingsProps) {
  const patterns = result.patterns.filter((pattern) => pattern.kind !== 'bruteforce');

  return (
    <section className="detail-section" aria-labelledby="patterns-title">
      <h3 id="patterns-title" className="detail-section__title">
        Detected patterns
      </h3>
      <p className="detail-section__intro">
        Where the guessable parts sit, by character position. The text itself is never shown.
      </p>

      <PatternMap result={result} />

      {patterns.length === 0 ? (
        <p className="detail-section__empty">
          No words, dates, keyboard runs or sequences were found. The estimate comes from the
          characters themselves.
        </p>
      ) : (
        <table className="table">
          <caption className="visually-hidden">Patterns found, with their positions</caption>
          <thead>
            <tr>
              <th scope="col">Pattern</th>
              <th scope="col">Characters</th>
              <th scope="col">What it means</th>
              <th scope="col" className="table__num">
                Guesses
              </th>
            </tr>
          </thead>
          <tbody>
            {patterns.map((pattern, index) => (
              <tr key={`${pattern.kind}-${pattern.start}-${index}`}>
                <td>
                  <span className="pattern-label">
                    <span className={`swatch pattern--${pattern.kind}`} aria-hidden="true" />
                    {PATTERN_LABELS[pattern.kind]}
                  </span>
                </td>
                <td className="num">
                  {pattern.start === pattern.end
                    ? pattern.start
                    : `${pattern.start} to ${pattern.end}`}
                </td>
                <td>{pattern.note}</td>
                <td className="table__num num">{formatPowerOfTen(pattern.guessesLog10)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {result.customMatches.length > 0 ? (
        <div className="custom-matches">
          <h4 className="custom-matches__title">
            <Icon name="dictionary" size={15} />
            Matches from your word lists
          </h4>
          <p>The matched words stay hidden. Only the list name and positions are shown.</p>
          <ul>
            {result.customMatches.slice(0, 6).map((match) => (
              <li key={`${match.dictionaryId}-${match.start}-${match.end}`}>
                <span>
                  {match.dictionaryName}, characters {match.start} to {match.end}
                </span>
                <span className={`severity severity--${match.severity}`}>{match.severity}</span>
              </li>
            ))}
          </ul>
          {result.customMatches.length > 6 ? (
            <p>{result.customMatches.length - 6} more matches not shown.</p>
          ) : null}
        </div>
      ) : null}

      <dl className="stats" aria-label="Model measurements">
        <div>
          <dt>Estimated guesses</dt>
          <dd className="num">
            {formatPowerOfTen(result.guessesLog10)}
            <span>{formatGuesses(result.guessesLog10)}</span>
          </dd>
        </div>
        <div>
          <dt>Length</dt>
          <dd className="num">
            {result.codePointLength.toLocaleString('en-US')}
            <span>{result.codePointLength === 1 ? 'character' : 'characters'}</span>
          </dd>
        </div>
        <div>
          <dt>Covered by patterns</dt>
          <dd className="num">
            {Math.round(result.patternCoverage * 100)}%<span>of characters</span>
          </dd>
        </div>
        <div>
          <dt>zxcvbn score</dt>
          <dd className="num">
            {result.score} of 4<span>{result.calcTimeMs.toLocaleString('en-US')} ms</span>
          </dd>
        </div>
      </dl>
    </section>
  );
}
