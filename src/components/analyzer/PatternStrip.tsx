import type { PatternFinding, PatternKind } from '../../types';
import { PATTERN_LABELS } from './PatternFindings';

interface PatternStripProps {
  password: string;
  patterns: PatternFinding[];
  revealed: boolean;
}

interface Cell {
  character: string;
  kind: PatternKind | null;
}

const MAX_CELLS = 64;

/**
 * Shows each character of the candidate, coloured by the pattern that covers
 * it. Characters stay masked unless the user has chosen to show the password.
 */
export function PatternStrip({ password, patterns, revealed }: PatternStripProps) {
  const characters = Array.from(password);
  const cells: Cell[] = characters.map((character) => ({ character, kind: null }));

  for (const pattern of patterns) {
    if (pattern.kind === 'bruteforce') continue;
    for (let position = pattern.start; position <= pattern.end; position += 1) {
      const cell = cells[position - 1];
      if (cell) cell.kind = pattern.kind;
    }
  }

  const kinds = Array.from(
    new Set(cells.map((cell) => cell.kind).filter((kind): kind is PatternKind => kind !== null)),
  );
  const shown = cells.slice(0, MAX_CELLS);
  const hiddenCount = cells.length - shown.length;

  return (
    <div className="strip">
      <div className="strip__cells" aria-hidden="true">
        {shown.map((cell, index) => (
          <span
            key={index}
            className={`strip__cell${cell.kind ? ` strip__cell--match pattern--${cell.kind}` : ''}`}
          >
            {revealed ? (cell.character === ' ' ? '\u2423' : cell.character) : '\u2022'}
          </span>
        ))}
        {hiddenCount > 0 ? <span className="strip__more">+{hiddenCount}</span> : null}
      </div>
      <p className="strip__legend">
        {kinds.length === 0 ? (
          <span>No recognizable patterns. Every character counts.</span>
        ) : (
          kinds.map((kind) => (
            <span key={kind} className="strip__key">
              <span className={`swatch pattern--${kind}`} aria-hidden="true" />
              {PATTERN_LABELS[kind]}
            </span>
          ))
        )}
      </p>
    </div>
  );
}
