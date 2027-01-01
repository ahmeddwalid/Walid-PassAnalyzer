import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import type { PatternFinding } from '../../../types';
import { PatternStrip } from '../PatternStrip';

const dictionaryWord: PatternFinding = {
  kind: 'dictionary',
  start: 1,
  end: 6,
  length: 6,
  guessesLog10: 2,
  note: '',
};

const year: PatternFinding = {
  kind: 'date',
  start: 7,
  end: 10,
  length: 4,
  guessesLog10: 3,
  note: '',
};

function cells(container: HTMLElement) {
  return Array.from(container.querySelectorAll('.strip__cell'));
}

describe('PatternStrip', () => {
  it('masks every character until the password is revealed', () => {
    const { container, rerender } = render(
      <PatternStrip password="summer2019" patterns={[dictionaryWord, year]} revealed={false} />,
    );
    expect(
      cells(container)
        .map((cell) => cell.textContent)
        .join(''),
    ).toBe('\u2022'.repeat(10));

    rerender(<PatternStrip password="summer2019" patterns={[dictionaryWord, year]} revealed />);
    expect(
      cells(container)
        .map((cell) => cell.textContent)
        .join(''),
    ).toBe('summer2019');
  });

  it('colours each character by the pattern that covers it and lists each kind once', () => {
    const { container } = render(
      <PatternStrip
        password="summer2019!"
        patterns={[dictionaryWord, year, { ...year, start: 8, end: 9 }]}
        revealed={false}
      />,
    );
    const all = cells(container);
    expect(all[0]).toHaveClass('pattern--dictionary');
    expect(all[6]).toHaveClass('pattern--date');
    expect(all[10]).not.toHaveClass('strip__cell--match');
    expect(container.querySelectorAll('.strip__key')).toHaveLength(2);
  });

  it('ignores brute force segments and says so when nothing is recognizable', () => {
    render(
      <PatternStrip
        password="q7#Lm2"
        patterns={[{ ...dictionaryWord, kind: 'bruteforce' }]}
        revealed={false}
      />,
    );
    expect(screen.getByText(/no recognizable patterns/i)).toBeInTheDocument();
  });

  it('caps very long input and counts the characters it left out', () => {
    const { container } = render(
      <PatternStrip password={'a'.repeat(70)} patterns={[]} revealed={false} />,
    );
    expect(cells(container)).toHaveLength(64);
    expect(screen.getByText('+6')).toBeInTheDocument();
  });
});
