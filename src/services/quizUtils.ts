import type { QuizQuestion } from '../types';

const CN_DIGIT_MAP: Record<string, string> = {
  零: '0',
  〇: '0',
  一: '1',
  二: '2',
  两: '2',
  三: '3',
  四: '4',
  五: '5',
  六: '6',
  七: '7',
  八: '8',
  九: '9',
};

export function stripOptionPrefix(option: string): string {
  return option.trim().replace(/^[A-Fa-f]\s*[.、:：)\]]\s*/u, '').trim();
}

export function normalizeAnswerText(text: string): string {
  const nfkc = text
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[μµ]/gu, 'u')
    .replace(/十([一二两三四五六七八九])/gu, (_, d: string) => `1${CN_DIGIT_MAP[d] ?? d}`)
    .replace(/([一二两三四五六七八九])十([一二两三四五六七八九])/gu, (_, a: string, b: string) => `${CN_DIGIT_MAP[a] ?? a}${CN_DIGIT_MAP[b] ?? b}`)
    .replace(/([一二两三四五六七八九])十/gu, (_, a: string) => `${CN_DIGIT_MAP[a] ?? a}0`)
    .replace(/十/gu, '10')
    .replace(/[零〇一二两三四五六七八九]/gu, (ch) => CN_DIGIT_MAP[ch] ?? ch);
  return nfkc.replace(/[\s，,。！？!?;；：:、"'`“”‘’「」【】（）()\[\]]+/gu, '');
}

function optionAppearsInText(normOption: string, normText: string): boolean {
  if (!normOption || normOption.length < 2) return false;
  const startsWithDigit = /^\d/u.test(normOption);
  const endsWithDigit = /\d$/u.test(normOption);
  let from = 0;
  while (from <= normText.length - normOption.length) {
    const idx = normText.indexOf(normOption, from);
    if (idx < 0) return false;
    const prev = idx > 0 ? normText[idx - 1] : '';
    const next = idx + normOption.length < normText.length ? normText[idx + normOption.length] : '';
    const leftOk = !startsWithDigit || !/[\d.]/u.test(prev);
    const rightOk = !endsWithDigit || !/[\d.]/u.test(next);
    if (leftOk && rightOk) return true;
    from = idx + 1;
  }
  return false;
}

export function inferOptionIndexFromExplanation(
  options: string[],
  explanation: string,
  type: 'single' | 'boolean',
): number | undefined {
  if (!explanation.trim() || options.length < 2) return undefined;

  if (type === 'boolean' && options.length === 2) {
    const tail = explanation.slice(-80);
    const wrongHit = /(?:答案|结论|判断)?(?:为|是)?\s*(?:错误|错|不正确|不成立|不对)|该(?:说法|表述|命题)(?:错误|不正确)/u.test(tail);
    const rightHit = /(?:答案|结论|判断)?(?:为|是)?\s*(?:正确|对)|该(?:说法|表述|命题)正确/u.test(tail);
    if (wrongHit && !rightHit) return 1;
    if (rightHit && !wrongHit) return 0;
    return undefined;
  }

  // 1. Explicit option letter in explanation (e.g., "故答案选 B", "正确答案为A")
  const explicitLetter = explanation.match(/(?:正确)?答案(?:为|是|选)\s*[：:]?\s*([A-F])(?![A-Za-z0-9])|(?:故|因此|所以|应)选\s*([A-F])(?![A-Za-z0-9])/iu);
  const letter = (explicitLetter?.[1] ?? explicitLetter?.[2])?.toUpperCase();
  if (letter) {
    const idx = letter.charCodeAt(0) - 65;
    if (idx >= 0 && idx < options.length) return idx;
  }

  const normOptions = options.map((opt) => normalizeAnswerText(stripOptionPrefix(opt)));
  if (normOptions.some((o) => !o)) return undefined;

  // 2. Check conclusion clause first (after "所以/因此/故/等于/=" or the final sentence)
  const conclusionSplit = explanation.split(/(?:所以|因此|故|综上|答案(?:为|是)|即(?:为)?|=|≈)/u);
  const tailClause = conclusionSplit.length > 1 ? conclusionSplit[conclusionSplit.length - 1] : explanation;
  const normTail = normalizeAnswerText(tailClause);
  if (normTail.length >= 2) {
    const tailMatches = normOptions
      .map((opt, idx) => ({ idx, hit: optionAppearsInText(opt, normTail) }))
      .filter((m) => m.hit);
    if (tailMatches.length === 1) return tailMatches[0].idx;
  }

  // 3. Check full explanation if uniquely matched
  const normFull = normalizeAnswerText(explanation);
  const fullMatches = normOptions
    .map((opt, idx) => ({ idx, hit: optionAppearsInText(opt, normFull) }))
    .filter((m) => m.hit);
  if (fullMatches.length === 1) return fullMatches[0].idx;

  return undefined;
}

export function optionMentionedInExplanation(option: string, explanation: string): boolean {
  const normOpt = normalizeAnswerText(stripOptionPrefix(option));
  const normExp = normalizeAnswerText(explanation);
  return optionAppearsInText(normOpt, normExp);
}

function parseLetterIndex(raw: string | undefined, optionCount: number, type: 'single' | 'boolean'): number | undefined {
  if (!raw) return undefined;
  const trimmed = raw.trim();
  if (type === 'boolean' && optionCount === 2) {
    if (/^(?:正确|对|true|t|√|是)$/iu.test(trimmed)) return 0;
    if (/^(?:错误|错|false|f|×|否)$/iu.test(trimmed)) return 1;
  }
  const letter = trimmed.match(/^([A-F])(?:\s*[.、:：)\]]|$)/iu)?.[1]?.toUpperCase();
  if (letter) {
    const idx = letter.charCodeAt(0) - 65;
    if (idx >= 0 && idx < optionCount) return idx;
  }
  return undefined;
}

export function resolveQuizCorrectIndex(params: {
  options: string[];
  explanation: string;
  type: 'single' | 'boolean';
  correctOption?: string;
  answerLetter?: string;
  rawCorrectIndex?: unknown;
  batchOneBased?: boolean;
}): number | undefined {
  const { options, explanation, type, correctOption, answerLetter, rawCorrectIndex, batchOneBased } = params;
  const normOptions = options.map((opt) => normalizeAnswerText(opt));

  // 1. Exact option text match (strongest, immune to 0-based vs 1-based bugs!)
  if (correctOption?.trim()) {
    const cleanTarget = normalizeAnswerText(stripOptionPrefix(correctOption));
    const exactIdx = normOptions.findIndex((opt) => opt === cleanTarget);
    if (exactIdx >= 0) return exactIdx;

    // Also tolerate LLM putting "A" or "正确" inside correctOption
    const fromOptionLetter = parseLetterIndex(correctOption, options.length, type);
    if (fromOptionLetter !== undefined) return fromOptionLetter;

    // Unique substring match when LLM copies option text with minor suffix/prefix
    if (cleanTarget.length >= 3) {
      const partialMatches = normOptions
        .map((opt, idx) => ({ idx, hit: opt.includes(cleanTarget) || cleanTarget.includes(opt) }))
        .filter((m) => m.hit);
      if (partialMatches.length === 1) return partialMatches[0].idx;
    }
  }

  // 2. Explicit answerLetter ("A".."D" or "正确"/"错误")
  const letterIdx = parseLetterIndex(answerLetter, options.length, type);
  const inferredIdx = inferOptionIndexFromExplanation(options, explanation, type);
  if (letterIdx !== undefined) {
    // Double-check against explanation only if explanation blatantly contradicts letterIdx
    if (
      inferredIdx !== undefined
      && inferredIdx !== letterIdx
      && !optionMentionedInExplanation(options[letterIdx], explanation)
    ) {
      return inferredIdx;
    }
    return letterIdx;
  }

  // 3. Fallback to numeric correctIndex (with 1-based batch & explanation self-correction!)
  let numericIdx: number | undefined;
  if (typeof rawCorrectIndex === 'number' && Number.isInteger(rawCorrectIndex)) {
    numericIdx = batchOneBased ? rawCorrectIndex - 1 : rawCorrectIndex;
  } else if (typeof rawCorrectIndex === 'string' && /^\d+$/u.test(rawCorrectIndex.trim())) {
    const parsed = Number.parseInt(rawCorrectIndex.trim(), 10);
    numericIdx = batchOneBased ? parsed - 1 : parsed;
  }

  if (numericIdx !== undefined && numericIdx >= 0 && numericIdx < options.length) {
    if (
      inferredIdx !== undefined
      && inferredIdx !== numericIdx
      && !optionMentionedInExplanation(options[numericIdx], explanation)
    ) {
      return inferredIdx;
    }
    return numericIdx;
  }

  // Handle lone 1-based overflow (e.g. correctIndex === 4 for a 4-option question!)
  if (numericIdx !== undefined && numericIdx === options.length) {
    const shifted = numericIdx - 1;
    if (inferredIdx !== undefined) return inferredIdx;
    return shifted;
  }

  return inferredIdx;
}

export function detectOneBasedQuizBatch(rawItems: unknown[]): boolean {
  let hasZero = false;
  let hasOverflowEqualToLen = false;
  let numericCount = 0;
  for (const item of rawItems) {
    if (typeof item !== 'object' || item === null || Array.isArray(item)) continue;
    const record = item as Record<string, unknown>;
    if (typeof record.correctOption === 'string' && record.correctOption.trim()) return false;
    if (typeof record.answerLetter === 'string' && record.answerLetter.trim()) return false;
    const opts = Array.isArray(record.options) ? record.options : [];
    const idx = record.correctIndex;
    if (typeof idx === 'number' && Number.isInteger(idx)) {
      numericCount++;
      if (idx === 0) hasZero = true;
      if (opts.length >= 2 && idx === opts.length) hasOverflowEqualToLen = true;
    }
  }
  return numericCount > 0 && !hasZero && hasOverflowEqualToLen;
}

/**
 * Conservative self-healing for previously cached AI quizzes that suffered from
 * the LLM 1-based off-by-one bug (e.g. explanation says "1μs" / "两个机器周期",
 * options[0]="1μs" / options[1]="2个机器周期", but stored correctIndex was +1).
 */
export function repairStoredQuiz(quiz: QuizQuestion): QuizQuestion {
  if (quiz.options.length < 2) return quiz;
  const inferred = inferOptionIndexFromExplanation(quiz.options, quiz.explanation, quiz.type);
  if (
    inferred !== undefined
    && inferred !== quiz.correctIndex
    && inferred === quiz.correctIndex - 1
    && !optionMentionedInExplanation(quiz.options[quiz.correctIndex], quiz.explanation)
  ) {
    return { ...quiz, correctIndex: inferred };
  }
  return quiz;
}
