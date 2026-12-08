import { describe, expect, it } from 'vitest';
import { EMPTY_QUESTION_FORM, formToQuestion, questionFormSchema, questionToForm } from '@/lib/question-form';

const form = {
  ...EMPTY_QUESTION_FORM,
  question: 'Which planet is known as the Red Planet?',
  option1: 'Venus',
  option2: 'Mars',
  option3: 'Jupiter',
  option4: 'Mercury',
  correct: '2' as const,
  keep: '3' as const,
  ap1: 10,
  ap2: 70,
  ap3: 15,
  ap4: 5,
};

describe('admin question form', () => {
  it('stores the answer text and keeps only the answer and one wrong option for 50:50', () => {
    const doc = formToQuestion(form);
    expect(doc.answer).toBe('Mars');
    expect([doc.ff1, doc.ff2, doc.ff3, doc.ff4]).toEqual(['', 'Mars', 'Jupiter', '']);
  });

  it('round-trips a stored question', () => {
    expect(questionToForm({ ...formToQuestion(form), id: 'q1' })).toEqual(form);
  });

  it('rejects polls that do not add up to 100 and 50:50 keeping the answer', () => {
    const result = questionFormSchema.safeParse({ ...form, ap1: 20, keep: '2' });
    expect(result.success).toBe(false);
    const paths = result.error?.issues.map((i) => i.path.join('.'));
    expect(paths).toContain('ap1');
    expect(paths).toContain('keep');
  });

  it('rejects duplicate options', () => {
    const result = questionFormSchema.safeParse({ ...form, option4: 'mars' });
    expect(result.error?.issues.some((i) => i.path.join('.') === 'option4')).toBe(true);
  });
});
