import { PATTERN_LABELS } from '../analyzer/PatternFindings';
import { Callout } from '../ui/Callout';
import { formatGuesses, formatPowerOfTen } from '../../lib/format';
import type { ComparisonEntry, PatternKind } from '../../types';
import { buildVerdict } from '../../lib/verdict';

interface ComparisonResultsProps {
  entries: ComparisonEntry[];
  duplicateCount: number;
  updating: boolean;
}

function kindsFor(entry: ComparisonEntry): Set<PatternKind> {
  return new Set(
    entry.analysis.patterns
      .filter((pattern) => pattern.kind !== 'bruteforce')
      .map((pattern) => pattern.kind),
  );
}

export function ComparisonResults({ entries, duplicateCount, updating }: ComparisonResultsProps) {
  if (entries.length < 2) return null;

  const sorted = [...entries].sort((left, right) => {
    if (right.analysis.guessesLog10 !== left.analysis.guessesLog10) {
      return right.analysis.guessesLog10 - left.analysis.guessesLog10;
    }
    return right.analysis.score - left.analysis.score;
  });

  const top = sorted[0];
  const maxLog = Math.max(1, ...sorted.map((entry) => entry.analysis.guessesLog10));
  const second = sorted[1];
  const ratioLog = top && second ? top.analysis.guessesLog10 - second.analysis.guessesLog10 : 0;

  const topKinds = top ? kindsFor(top) : new Set<PatternKind>();
  const secondKinds = second ? kindsFor(second) : new Set<PatternKind>();
  const topAvoids = second ? [...secondKinds].filter((kind) => !topKinds.has(kind)) : [];
  const topContains = top ? [...topKinds] : [];

  return (
    <section
      className={`ranking${updating ? ' is-updating' : ''}`}
      aria-labelledby="comparison-results-title"
      aria-busy={updating}
    >
      <h2 id="comparison-results-title" className="section-title">
        Ranking
      </h2>

      <div className="table-scroll">
        <table className="table ranking__table">
          <caption className="visually-hidden">
            Candidates ranked by estimated guesses, hardest to guess first
          </caption>
          <thead>
            <tr>
              <th scope="col" className="table__num">
                #
              </th>
              <th scope="col">Candidate</th>
              <th scope="col">Strength</th>
              <th scope="col" className="table__num">
                Guesses
              </th>
              <th scope="col">Fastest crack</th>
              <th scope="col">Patterns</th>
            </tr>
          </thead>
          <tbody>
            {sorted.map((entry) => {
              const verdict = buildVerdict(entry.analysis);
              const fastest = [...entry.analysis.attacks].sort(
                (left, right) => left.seconds - right.seconds,
              )[0];
              const kinds = [...kindsFor(entry)];
              return (
                <tr key={entry.id} className="comparison-row">
                  <td className="table__num ranking__rank">{entry.rank}</td>
                  <th scope="row">
                    {entry.label}
                    <span className="ranking__sub num">
                      {entry.analysis.codePointLength} characters
                    </span>
                  </th>
                  <td>
                    <span className={`ranking__strength tier-${verdict.tier}`}>
                      <span className="mini-meter" aria-hidden="true">
                        {[0, 1, 2, 3, 4].map((step) => (
                          <span
                            key={step}
                            data-filled={step <= verdict.tier ? 'true' : undefined}
                          />
                        ))}
                      </span>
                      {verdict.label}
                    </span>
                  </td>
                  <td className={`table__num tier-${verdict.tier}`}>
                    {formatPowerOfTen(entry.analysis.guessesLog10)}
                    <span className="guess-bar" aria-hidden="true">
                      <span
                        style={{
                          width: `${Math.max(4, (entry.analysis.guessesLog10 / maxLog) * 100)}%`,
                        }}
                      />
                    </span>
                    <span className="ranking__sub">
                      {formatGuesses(entry.analysis.guessesLog10)}
                    </span>
                  </td>
                  <td>
                    {fastest?.display ?? 'Unknown'}
                    <span className="ranking__sub">{fastest?.label ?? ''}</span>
                  </td>
                  <td>
                    {kinds.length === 0
                      ? 'None found'
                      : kinds
                          .slice(0, 4)
                          .map((kind) => PATTERN_LABELS[kind])
                          .join(', ')}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {top && second ? (
        <div className="ranking__summary">
          {ratioLog >= 1 ? (
            <p>
              <strong>{top.label}</strong> would take about{' '}
              <strong className="num">{formatPowerOfTen(ratioLog)}</strong> times more guesses than{' '}
              <strong>{second.label}</strong>.
            </p>
          ) : ratioLog >= 0.3 ? (
            <p>
              <strong>{top.label}</strong> would take somewhat more guesses than{' '}
              <strong>{second.label}</strong>, but less than ten times as many. Treat the gap as a
              hint, not a verdict.
            </p>
          ) : (
            <p>
              <strong>{top.label}</strong> and <strong>{second.label}</strong> are too close for the
              model to separate. Treat them as equal.
            </p>
          )}
          {topAvoids.length > 0 ? (
            <p>
              {top.label} avoids what weakens {second.label}:{' '}
              {topAvoids.map((kind) => PATTERN_LABELS[kind].toLowerCase()).join(', ')}.
            </p>
          ) : topContains.length > 0 && secondKinds.size > 0 ? (
            <p>Both contain recognizable patterns. The difference is in how much of each.</p>
          ) : topContains.length > 0 ? (
            <p>
              {top.label} contains a{' '}
              {topContains.map((kind) => PATTERN_LABELS[kind].toLowerCase()).join(', ')}, but its
              length more than makes up for it.
            </p>
          ) : null}
        </div>
      ) : null}

      {duplicateCount > 0 ? (
        <Callout tone="warning" icon="alert" title="Duplicate candidates">
          {duplicateCount} {duplicateCount === 1 ? 'candidate is' : 'candidates are'} identical to
          another one, so they rank the same. Reusing one password across accounts is the bigger
          risk.
        </Callout>
      ) : null}

      <details className="disclosure">
        <summary>Limits of this comparison</summary>
        <div className="disclosure__body">
          <p>
            The order comes from zxcvbn's estimated guesses, not from counting character types. Two
            candidates can share a score and still be orders of magnitude apart, which is why the
            guess counts are shown. A small gap may be noise.
          </p>
          <p>
            The model cannot tell whether a candidate is reused, already leaked, or allowed by a
            given site.
          </p>
        </div>
      </details>
    </section>
  );
}
