import { buildRecommendations } from '../../lib/recommendations';
import type { AnalysisResult } from '../../types';

interface RecommendationsProps {
  result: AnalysisResult;
}

export function Recommendations({ result }: RecommendationsProps) {
  const hygiene = buildRecommendations(result).filter((item) => item.group === 'hygiene');

  return (
    <section className="detail-section" aria-labelledby="hygiene-title">
      <h3 id="hygiene-title" className="detail-section__title">
        Protecting the account
      </h3>
      <p className="detail-section__intro">
        A strong password is one layer. These matter at least as much.
      </p>
      <ul className="plain-list">
        {hygiene.map((item) => (
          <li key={item.title}>
            <strong>{item.title}.</strong> {item.body}
          </li>
        ))}
      </ul>
    </section>
  );
}
