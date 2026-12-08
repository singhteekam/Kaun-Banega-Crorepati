import { z } from 'zod';
import { DIFFICULTIES, type Question, type QuestionDoc } from '@/lib/types';

// The admin question form, and its conversion to and from the stored question document
// (option1-4, answer = the correct option's text, ff1-4 = options left after 50:50, ap1-4 = audience poll %).
// Mode (a mode id) and difficulty are optional tags: "" means "not set" and is not stored.

export const OPTION_KEYS = ['1', '2', '3', '4'] as const;
export const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const;

const option = z.string().trim().min(1, 'Enter this option').max(120, 'Keep it under 120 characters');
const percent = z.number({ error: 'Enter a number' }).int('Use a whole number').min(0, '0–100').max(100, '0–100');

export const questionFormSchema = z
  .object({
    question: z.string().trim().min(10, 'Write the full question').max(300, 'Keep it under 300 characters'),
    option1: option,
    option2: option,
    option3: option,
    option4: option,
    correct: z.enum(OPTION_KEYS),
    keep: z.enum(OPTION_KEYS),
    mode: z.string(),
    difficulty: z.enum(['', ...DIFFICULTIES]),
    ap1: percent,
    ap2: percent,
    ap3: percent,
    ap4: percent,
  })
  .superRefine((form, ctx) => {
    const options = [form.option1, form.option2, form.option3, form.option4].map((o) => o.toLowerCase());
    options.forEach((o, i) => {
      if (options.indexOf(o) !== i) ctx.addIssue({ code: 'custom', path: [`option${i + 1}`], message: 'Each option must be different' });
    });
    if (form.keep === form.correct) ctx.addIssue({ code: 'custom', path: ['keep'], message: 'Pick a wrong option to keep' });
    if (form.ap1 + form.ap2 + form.ap3 + form.ap4 !== 100) ctx.addIssue({ code: 'custom', path: ['ap1'], message: 'The four percentages must add up to 100' });
  });

export type QuestionForm = z.infer<typeof questionFormSchema>;

export const EMPTY_QUESTION_FORM: QuestionForm = {
  question: '',
  option1: '',
  option2: '',
  option3: '',
  option4: '',
  correct: '1',
  keep: '2',
  mode: '',
  difficulty: '',
  ap1: 55,
  ap2: 20,
  ap3: 15,
  ap4: 10,
};

export function questionToForm(q: Question): QuestionForm {
  const options = [q.option1, q.option2, q.option3, q.option4];
  const correctIndex = Math.max(0, options.indexOf(q.answer));
  const ff = [q.ff1, q.ff2, q.ff3, q.ff4];
  const keptIndex = ff.findIndex((value, i) => i !== correctIndex && value.trim() !== '');
  const keepIndex = keptIndex >= 0 ? keptIndex : (correctIndex + 1) % 4;
  return {
    question: q.question,
    option1: q.option1,
    option2: q.option2,
    option3: q.option3,
    option4: q.option4,
    correct: OPTION_KEYS[correctIndex],
    keep: OPTION_KEYS[keepIndex],
    mode: q.mode ?? '',
    difficulty: q.difficulty ?? '',
    ap1: q.ap1,
    ap2: q.ap2,
    ap3: q.ap3,
    ap4: q.ap4,
  };
}

export function formToQuestion(form: QuestionForm): QuestionDoc {
  const options = [form.option1, form.option2, form.option3, form.option4];
  const keepAfterFiftyFifty = (key: (typeof OPTION_KEYS)[number], i: number) => (key === form.correct || key === form.keep ? options[i] : '');
  const [ff1, ff2, ff3, ff4] = OPTION_KEYS.map(keepAfterFiftyFifty);
  return {
    question: form.question,
    option1: form.option1,
    option2: form.option2,
    option3: form.option3,
    option4: form.option4,
    answer: options[OPTION_KEYS.indexOf(form.correct)],
    ff1,
    ff2,
    ff3,
    ff4,
    ap1: form.ap1,
    ap2: form.ap2,
    ap3: form.ap3,
    ap4: form.ap4,
    ...(form.mode ? { mode: form.mode } : {}),
    ...(form.difficulty ? { difficulty: form.difficulty } : {}),
  };
}
