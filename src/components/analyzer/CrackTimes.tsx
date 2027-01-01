import { getFastestAttack } from '../../lib/verdict';
import type { AnalysisResult } from '../../types';

const SCENARIOS: Record<string, { title: string; detail: string }> = {
  online_throttling_100_per_hour: {
    title: 'Online, rate limited',
    detail: '100 guesses an hour',
  },
  online_no_throttling_10_per_second: {
    title: 'Online, no limits',
    detail: '10 guesses a second',
  },
  offline_slow_hashing_1e4_per_second: {
    title: 'Offline, slow hash',
    detail: 'Leaked bcrypt or Argon2 hashes',
  },
  offline_fast_hashing_1e10_per_second: {
    title: 'Offline, fast hash',
    detail: 'Leaked MD5 or SHA-1, on GPUs',
  },
};

const MINUTE = 60;
const DAY = 24 * 60 * 60;
const YEAR = 365 * DAY;
/** The bar spans one second to about three centuries, on a log scale. */
const SCALE_MAX = Math.log10(100 * YEAR * 3);

const TICKS = [
  { label: '1 min', seconds: MINUTE },
  { label: '1 day', seconds: DAY },
  { label: '1 year', seconds: YEAR },
];

function position(seconds: number): number {
  if (!Number.isFinite(seconds)) return 100;
  const log = Math.log10(Math.max(seconds, 1));
  return Math.min(100, Math.max(0, (log / SCALE_MAX) * 100));
}

function risk(seconds: number): 'bad' | 'meh' | 'ok' {
  if (Number.isFinite(seconds) && seconds < DAY) return 'bad';
  if (Number.isFinite(seconds) && seconds < YEAR) return 'meh';
  return 'ok';
}

interface CrackTimesProps {
  result: AnalysisResult;
}

export function CrackTimes({ result }: CrackTimesProps) {
  const fastest = getFastestAttack(result);

  return (
    <div className="crack-times">
      <h3 className="crack-times__heading">Time to crack</h3>
      <dl className="crack-times__list">
        {result.attacks.map((attack) => {
          const scenario = SCENARIOS[attack.key];
          const level = risk(attack.seconds);
          return (
            <div
              key={attack.key}
              className={`crack-row crack-row--${level}`}
              data-fastest={fastest?.key === attack.key ? 'true' : undefined}
            >
              <dt className="crack-row__name">
                <span className="crack-row__title">{scenario?.title ?? attack.label}</span>
                <span className="crack-row__detail">{scenario?.detail ?? attack.rateLabel}</span>
              </dt>
              <dd className="crack-row__value">{attack.display}</dd>
              <dd className="crack-row__bar" aria-hidden="true">
                <span style={{ width: `${Math.max(2, position(attack.seconds))}%` }} />
              </dd>
            </div>
          );
        })}
      </dl>
      <div className="crack-times__scale" aria-hidden="true">
        {TICKS.map((tick) => (
          <span key={tick.label} style={{ left: `${position(tick.seconds)}%` }}>
            {tick.label}
          </span>
        ))}
      </div>
    </div>
  );
}
