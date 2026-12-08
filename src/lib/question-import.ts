import { formToQuestion, OPTION_KEYS, OPTION_LETTERS, questionFormSchema, type QuestionForm } from '@/lib/question-form';
import { DIFFICULTIES, type Mode, type QuestionDoc } from '@/lib/types';

// Bulk import for the question bank. Accepts a JSON array or CSV with a header row:
//   JSON: [{ "question": "…", "options": ["A", "B", "C", "D"], "answer": "B", "difficulty": "Easy", "mode": "Classic" }]
//         (option1…option4 work instead of "options"; answer is the option text, a letter A–D or a number 1–4)
//   CSV:  question,option1,option2,option3,option4,answer,difficulty,mode
// Each row is checked with the same rules as the question form, and the 50:50 and audience poll are filled in.

export const IMPORT_CSV_HEADER = ['question', 'option1', 'option2', 'option3', 'option4', 'answer', 'difficulty', 'mode'] as const;

export interface ImportRow {
  question: string;
  options: string[];
  answer: string;
  difficulty?: string;
  mode?: string;
}

export interface ImportResult {
  questions: QuestionDoc[];
  /** One line per rejected row ("Row 4: Each option must be different"). */
  errors: string[];
}

/** Audience poll: the right answer gets the biggest share, the rest go to the wrong options in order. */
const POLL_FOR_CORRECT = 55;
const POLL_FOR_WRONG = [20, 15, 10];

/** Splits CSV text into rows of cells, honouring double-quoted cells with commas, quotes ("") and line breaks. */
export function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    if (quoted) {
      if (char === '"' && text[i + 1] === '"') {
        cell += '"';
        i++;
      } else if (char === '"') quoted = false;
      else cell += char;
    } else if (char === '"') quoted = true;
    else if (char === ',') {
      row.push(cell);
      cell = '';
    } else if (char === '\n' || char === '\r') {
      if (char === '\r' && text[i + 1] === '\n') i++;
      row.push(cell);
      if (row.some((c) => c.trim() !== '')) rows.push(row);
      row = [];
      cell = '';
    } else cell += char;
  }
  row.push(cell);
  if (row.some((c) => c.trim() !== '')) rows.push(row);
  return rows;
}

const text = (value: unknown) => (typeof value === 'string' || typeof value === 'number' ? String(value).trim() : '');

function rowFromObject(value: unknown): ImportRow {
  const record = value && typeof value === 'object' ? (value as Record<string, unknown>) : {};
  const options = Array.isArray(record.options) ? record.options.map(text) : [record.option1, record.option2, record.option3, record.option4].map(text);
  return { question: text(record.question), options, answer: text(record.answer), difficulty: text(record.difficulty), mode: text(record.mode) };
}

function rowsFromCsv(input: string): { rows: ImportRow[]; error?: string } {
  const [header, ...body] = parseCsv(input);
  const columns = header.map((h) => h.trim().toLowerCase());
  const missing = IMPORT_CSV_HEADER.slice(0, 6).filter((c) => !columns.includes(c));
  if (missing.length > 0) return { rows: [], error: `The CSV header is missing: ${missing.join(', ')}. Start with the line ${IMPORT_CSV_HEADER.join(',')}` };
  const cell = (cells: string[], name: string) => (cells[columns.indexOf(name)] ?? '').trim();
  return {
    rows: body.map((cells) => ({
      question: cell(cells, 'question'),
      options: ['option1', 'option2', 'option3', 'option4'].map((name) => cell(cells, name)),
      answer: cell(cells, 'answer'),
      difficulty: cell(cells, 'difficulty'),
      mode: cell(cells, 'mode'),
    })),
  };
}

/** Which option is right: its text, a letter (A–D) or a number (1–4). -1 when none matches. */
function correctIndex(row: ImportRow): number {
  const answer = row.answer.toLowerCase();
  const byText = row.options.findIndex((o) => o.toLowerCase() === answer);
  if (byText >= 0) return byText;
  const byLetter = OPTION_LETTERS.findIndex((l) => l.toLowerCase() === answer);
  if (byLetter >= 0) return byLetter;
  return OPTION_KEYS.findIndex((k) => k === answer);
}

/** Turns one import row into a stored question, or explains what is wrong with it. */
export function rowToQuestion(row: ImportRow, modes: Mode[]): { question: QuestionDoc } | { error: string } {
  if (row.options.length !== 4) return { error: 'Give exactly four options' };
  const correct = correctIndex(row);
  if (correct < 0) return { error: `The answer “${row.answer}” is not one of the options (use its text, A–D or 1–4)` };

  const difficulty = DIFFICULTIES.find((d) => d.toLowerCase() === (row.difficulty ?? '').toLowerCase());
  if (row.difficulty && !difficulty) return { error: `Difficulty must be Easy, Medium or Hard, not “${row.difficulty}”` };

  const wanted = (row.mode ?? '').toLowerCase();
  const mode = modes.find((m) => m.id.toLowerCase() === wanted || m.name.toLowerCase() === wanted);
  if (wanted && !mode) return { error: `There is no mode called “${row.mode}”. Add it under Modes & unlocks first, or leave mode empty` };

  const wrong = [0, 1, 2, 3].filter((i) => i !== correct);
  const poll = [0, 0, 0, 0];
  poll[correct] = POLL_FOR_CORRECT;
  wrong.forEach((i, n) => (poll[i] = POLL_FOR_WRONG[n]));

  const form: QuestionForm = {
    question: row.question,
    option1: row.options[0],
    option2: row.options[1],
    option3: row.options[2],
    option4: row.options[3],
    correct: OPTION_KEYS[correct],
    keep: OPTION_KEYS[wrong[0]],
    mode: mode?.id ?? '',
    difficulty: difficulty ?? '',
    ap1: poll[0],
    ap2: poll[1],
    ap3: poll[2],
    ap4: poll[3],
  };
  const parsed = questionFormSchema.safeParse(form);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? 'This row is not a valid question' };
  return { question: formToQuestion(parsed.data) };
}

/** Parses pasted or uploaded JSON / CSV. Valid rows become questions; every invalid row is listed with its number. */
export function parseQuestionImport(input: string, modes: Mode[]): ImportResult {
  const trimmed = input.trim();
  if (!trimmed) return { questions: [], errors: [] };

  let rows: ImportRow[];
  let firstRow = 1;
  if (trimmed.startsWith('[') || trimmed.startsWith('{')) {
    let data: unknown;
    try {
      data = JSON.parse(trimmed);
    } catch {
      return { questions: [], errors: ['This is not valid JSON. Check for a missing comma or quote, or paste CSV instead.'] };
    }
    rows = (Array.isArray(data) ? data : [data]).map(rowFromObject);
  } else {
    const csv = rowsFromCsv(trimmed);
    if (csv.error) return { questions: [], errors: [csv.error] };
    rows = csv.rows;
    firstRow = 2;
  }

  const result: ImportResult = { questions: [], errors: [] };
  const seen = new Set<string>();
  rows.forEach((row, i) => {
    const converted = rowToQuestion(row, modes);
    const label = `Row ${i + firstRow}`;
    if ('error' in converted) result.errors.push(`${label}: ${converted.error}`);
    else if (seen.has(converted.question.question.toLowerCase())) result.errors.push(`${label}: The same question appears earlier in the list`);
    else {
      seen.add(converted.question.question.toLowerCase());
      result.questions.push(converted.question);
    }
  });
  return result;
}
