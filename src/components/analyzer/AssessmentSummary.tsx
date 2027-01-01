import { hashForRoute } from '../../hooks/useRoute';
import { buildRecommendations } from '../../lib/recommendations';
import { buildVerdict } from '../../lib/verdict';
import type { AnalysisResult, BreachResult } from '../../types';
import { Icon } from '../Icon';
import { Callout } from '../ui/Callout';
import { CrackTimes } from './CrackTimes';
import { Gauge } from '../ui/Gauge';

interface AssessmentSummaryProps {
  result: AnalysisResult;
  breach: BreachResult | null;
  detailsOpen: boolean;
  onToggleDetails: () => void;
}

function adviceHeading(tier: number): string {
  if (tier <= 2) return 'How to fix it';
  if (tier === 3) return 'How to make it stronger';
  return 'Worth keeping in mind';
}

export function AssessmentSummary({
  result,
  breach,
  detailsOpen,
  onToggleDetails,
}: AssessmentSummaryProps) {
  const verdict = buildVerdict(result);
  const advice = buildRecommendations(result).filter((item) => item.group === 'candidate');
  const highCustom = result.customMatches.filter((match) => match.severity === 'high');
  const needsReplacing = verdict.tier <= 2 || Boolean(breach?.found);
  const tier = breach?.found ? 0 : verdict.tier;

  const modelWarning = result.feedback.warning.trim();

  return (
    <section className={`assessment tier-${tier}`} aria-labelledby="assessment-title">
      <div className="assessment__main">
        <div className="assessment__head">
          <Gauge filled={tier + 1} size={88} />
          <div className="assessment__title">
            <h2 id="assessment-title" className="assessment__label">
              {breach?.found ? 'Breached' : verdict.label}
            </h2>
            <p className="assessment__sub">
              {verdict.qualifier ? `${verdict.qualifier}. ` : ''}
              Strength {tier + 1} of 5
            </p>
          </div>
        </div>

        <p className="assessment__explanation">{verdict.explanation}</p>

        {modelWarning ? (
          <p className="assessment__warning">
            <Icon name="alert" size={15} />
            <span>{modelWarning.replace(/\.$/, '')}.</span>
          </p>
        ) : null}

        {breach?.found ? (
          <Callout tone="danger" icon="alert" title="Found in known data breaches">
            This password appears{' '}
            <strong>
              {breach.count.toLocaleString('en-US')} {breach.count === 1 ? 'time' : 'times'}
            </strong>{' '}
            in the Pwned Passwords data set. Do not use it on any account.
          </Callout>
        ) : null}

        {result.onlyWhitespace ? (
          <Callout tone="warning" icon="alert" title="Whitespace-only input">
            Spaces count toward length, but a password made only of whitespace is trivial to guess.
            Use words or random characters instead.
          </Callout>
        ) : null}

        {highCustom.length > 0 ? (
          <Callout tone="neutral" icon="dictionary" title="Matches one of your word lists">
            {highCustom.length === 1
              ? 'One match from an imported list covers '
              : `${highCustom.length} matches from imported lists cover `}
            {highCustom.reduce((sum, match) => sum + match.wordLength, 0).toLocaleString('en-US')}{' '}
            characters. Anyone with that list could guess it much faster.
          </Callout>
        ) : result.dictionaryAdjusted ? (
          <Callout tone="neutral" icon="dictionary" title="Adjusted by an imported word list">
            A term from one of your lists lowered the estimate. The matched word is never shown or
            exported.
          </Callout>
        ) : null}

        {result.hasUnicode ? (
          <Callout tone="neutral" icon="info" title="Contains non-ASCII characters">
            They count toward the estimate, but some sites reject or rewrite them. Check the site's
            rules before you rely on this password.
          </Callout>
        ) : null}

        {advice.length > 0 ? (
          <div className="advice">
            <h3 className="advice__heading">{adviceHeading(verdict.tier)}</h3>
            <ul className="advice__list">
              {advice.map((item) => (
                <li key={item.title}>
                  <strong>{item.title}.</strong> {item.body}
                </li>
              ))}
            </ul>
          </div>
        ) : null}

        <div className="assessment__actions">
          {needsReplacing ? (
            <a className="button button--primary" href={hashForRoute('generate')}>
              Generate a stronger password
            </a>
          ) : null}
          <button
            type="button"
            className="button"
            aria-expanded={detailsOpen}
            aria-controls="detailed-analysis"
            onClick={onToggleDetails}
          >
            {detailsOpen ? 'Hide details' : 'Show details'}
            <Icon
              name="chevronDown"
              size={15}
              className={`chevron${detailsOpen ? ' chevron--open' : ''}`}
            />
          </button>
        </div>
      </div>

      <CrackTimes result={result} />
    </section>
  );
}
