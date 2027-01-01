import { ATTACK_DEFINITIONS } from '../../constants';

export function AttackSpectrum() {
  return (
    <section className="detail-section" aria-labelledby="attack-title">
      <h3 id="attack-title" className="detail-section__title">
        How the crack times are estimated
      </h3>
      <p className="detail-section__intro">
        Each time assumes the attacker tries likely guesses first and succeeds about halfway
        through. Real hardware, hashing settings and rate limits can move these by orders of
        magnitude.
      </p>
      <dl className="assumptions">
        {ATTACK_DEFINITIONS.map((definition) => (
          <div key={definition.key} className="assumptions__row">
            <dt>
              {definition.label}
              <span className="num">{definition.rateLabel}</span>
            </dt>
            <dd>{definition.assumption}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
