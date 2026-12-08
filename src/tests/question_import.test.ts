import { describe, expect, it } from 'vitest';
import { DEFAULT_CATEGORIES } from '@/lib/categories';
import { parseCsv, parseQuestionImport } from '@/lib/question-import';
import { starterQuestionsFor } from '@/lib/starter-questions';
import type { Mode } from '@/lib/types';

const classic: Mode = {
  id: 'mode-classic',
  name: 'Classic',
  description: '',
  difficulty: 'Mixed',
  questionsPerLevel: 16,
  secondsPerQuestion: 45,
  unlockType: 'free',
  unlockValue: 0,
  levels: [],
  order: 1,
  active: true,
};

describe('parseCsv', () => {
  it('handles quoted cells with commas, quotes and line breaks', () => {
    expect(parseCsv('a,"b, c","say ""hi"""\r\n"multi\nline",x,y\n')).toEqual([
      ['a', 'b, c', 'say "hi"'],
      ['multi\nline', 'x', 'y'],
    ]);
  });
});

describe('parseQuestionImport', () => {
  it('reads CSV, fills in 50:50 and the audience poll, and matches modes by name', () => {
    const csv = [
      'question,option1,option2,option3,option4,answer,difficulty,mode',
      'Which planet is known as the Red Planet?,Venus,Mars,Jupiter,Mercury,Mars,easy,classic',
    ].join('\n');
    const { questions, errors } = parseQuestionImport(csv, [classic]);
    expect(errors).toEqual([]);
    expect(questions).toHaveLength(1);
    const [q] = questions;
    expect(q.answer).toBe('Mars');
    expect(q.difficulty).toBe('Easy');
    expect(q.mode).toBe('mode-classic');
    expect([q.ff1, q.ff2, q.ff3, q.ff4].filter(Boolean)).toEqual(['Venus', 'Mars']);
    expect(q.ap1 + q.ap2 + q.ap3 + q.ap4).toBe(100);
    expect(q.ap2).toBe(55);
  });

  it('reads JSON with an options array and a letter answer', () => {
    const json = JSON.stringify([{ question: 'What is the currency of Japan?', options: ['Yuan', 'Yen', 'Won', 'Ringgit'], answer: 'B' }]);
    const { questions, errors } = parseQuestionImport(json, []);
    expect(errors).toEqual([]);
    expect(questions[0].answer).toBe('Yen');
    expect(questions[0].difficulty).toBeUndefined();
  });

  it('lists every invalid row with its number and keeps the valid ones', () => {
    const csv = [
      'question,option1,option2,option3,option4,answer',
      'Which planet is known as the Red Planet?,Venus,Mars,Jupiter,Mercury,Pluto',
      'Which gas do plants take in for photosynthesis?,Oxygen,Oxygen,Nitrogen,Carbon dioxide,Carbon dioxide',
      'Which organ pumps blood around the body?,Lungs,Liver,Kidney,Heart,4',
    ].join('\n');
    const { questions, errors } = parseQuestionImport(csv, []);
    expect(questions).toHaveLength(1);
    expect(errors).toHaveLength(2);
    expect(errors[0]).toMatch(/^Row 2: The answer “Pluto”/);
    expect(errors[1]).toBe('Row 3: Each option must be different');
  });

  it('explains a missing CSV header and broken JSON', () => {
    expect(parseQuestionImport('question,answer\nWhy?,Yes', []).errors[0]).toMatch(/missing: option1, option2, option3, option4/);
    expect(parseQuestionImport('[{"question": ', []).errors[0]).toMatch(/not valid JSON/);
  });
});

describe('starter questions', () => {
  it('gives every built-in category a full game of valid questions', () => {
    for (const category of DEFAULT_CATEGORIES) {
      const rows = starterQuestionsFor(category.id);
      const { questions, errors } = parseQuestionImport(JSON.stringify(rows), []);
      expect(errors, category.name).toEqual([]);
      expect(questions, category.name).toHaveLength(16);
    }
  });

  it('puts every set in the mixed bank', () => {
    expect(starterQuestionsFor('KBC')).toHaveLength(16 * DEFAULT_CATEGORIES.length);
  });
});
