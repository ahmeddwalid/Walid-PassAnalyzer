import { ANALYZER_EXAMPLES } from '../../constants';
import { hashForRoute } from '../../hooks/useRoute';

interface AnalyzerEmptyStateProps {
  onLoadExample: (value: string) => void;
}

export function AnalyzerEmptyState({ onLoadExample }: AnalyzerEmptyStateProps) {
  return (
    <section className="starter" aria-labelledby="examples-title">
      <h2 id="examples-title" className="starter__title">
        Not sure what to test? Try one of these
      </h2>
      <ul className="starter__list">
        {ANALYZER_EXAMPLES.map((example) => (
          <li key={example.id}>
            <button
              type="button"
              className="starter__example"
              onClick={() => onLoadExample(example.value)}
            >
              <span className="starter__example-label">{example.label}</span>
              <code className="starter__example-value" aria-hidden="true">
                {example.value}
              </code>
            </button>
          </li>
        ))}
      </ul>
      <p className="starter__hint">
        Avoid typing a password you actually use. If you need a new one,{' '}
        <a href={hashForRoute('generate')}>generate it here</a>.
      </p>
    </section>
  );
}
