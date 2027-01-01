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

const ONE_DAY_SECONDS = 24 * 60 * 60;
const ONE_YEAR_SECONDS = 365 * ONE_DAY_SECONDS;

function riskClass(seconds: number): string {
  if (!Number.isFinite(seconds)) return 'time--safe';
  if (seconds < ONE_DAY_SECONDS) return 'time--bad';
  if (seconds < ONE_YEAR_SECONDS) return 'time--meh';
  return 'time--safe';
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
          return (
            <div
              key={attack.key}
              className="crack-times__row"
              data-fastest={fastest?.key === attack.key ? 'true' : undefined}
            >
              <dt>
                <span className="crack-times__title">{scenario?.title ?? attack.label}</span>
                <span className="crack-times__detail">{scenario?.detail ?? attack.rateLabel}</span>
              </dt>
              <dd className={`crack-times__value ${riskClass(attack.seconds)}`}>
                {attack.display}
              </dd>
            </div>
          );
        })}
      </dl>
      <p className="crack-times__note">
        Rough estimates for an attacker working through likely guesses first.
      </p>
    </div>
  );
}
