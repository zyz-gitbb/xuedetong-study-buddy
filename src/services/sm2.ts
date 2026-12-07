import type { ConceptNode, Course, Flashcard, MasteryLevel, PrerequisiteNode } from '../types';

const DAY_MS = 86_400_000;
const MASTERY_ORDER: Record<MasteryLevel, number> = { weak: 0, learning: 1, mastered: 2 };

export function rateFlashcard(card: Flashcard, rating: 'again' | 'hard' | 'mastered'): Flashcard {
  const now = Date.now();
  if (rating === 'again') {
    return {
      ...card, status: rating, repetitions: 0, intervalDays: 0,
      easeFactor: Math.max(1.3, card.easeFactor - 0.2), nextReviewAt: now,
    };
  }
  if (rating === 'hard') {
    return {
      ...card, status: rating, repetitions: Math.max(1, card.repetitions), intervalDays: 1,
      easeFactor: Math.max(1.3, card.easeFactor - 0.1), nextReviewAt: now + DAY_MS,
    };
  }

  const { repetitions, intervalDays, easeFactor } = card;
  const nextInterval = repetitions === 0 ? 1 : repetitions === 1 ? 3 : Math.round(intervalDays * easeFactor);
  return {
    ...card, status: rating, repetitions: repetitions + 1, intervalDays: nextInterval,
    easeFactor: Math.min(3, easeFactor + 0.1), nextReviewAt: now + nextInterval * DAY_MS,
  };
}

export function countPrerequisiteProgress(prereqs: PrerequisiteNode[]): { total: number; understood: number } {
  let total = 0;
  let understood = 0;
  for (const node of prereqs) {
    const children = countPrerequisiteProgress(node.prerequisites ?? []);
    total += 1 + children.total;
    understood += Number(node.understood === true) + children.understood;
  }
  return { total, understood };
}

function ratio(count: number, total: number): number {
  return total > 0 ? count / total : 0;
}

export function isFlashcardPending(card: Flashcard): boolean {
  return card.status !== 'mastered';
}

export function calculateCourseAnalytics(course: Course) {
  const { concepts, flashcards, quizzes } = course;
  const masteredConcepts = concepts.filter(({ mastery }) => mastery === 'mastered').length;
  const learningConcepts = concepts.filter(({ mastery }) => mastery === 'learning').length;
  const masteredFlashcards = flashcards.filter(({ status }) => status === 'mastered').length;
  const quizAttempted = quizzes.filter(({ lastResult }) => lastResult !== undefined).length;
  const quizCorrect = quizzes.filter(({ lastResult }) => lastResult === 'correct').length;
  const quizRatio = ratio(quizCorrect, quizAttempted);
  let prereqTotal = 0;
  let prereqUnderstood = 0;
  for (const concept of concepts) {
    const progress = countPrerequisiteProgress(concept.prerequisites);
    prereqTotal += progress.total;
    prereqUnderstood += progress.understood;
  }

  const readinessScore = Math.round(
    40 * ratio(masteredConcepts + 0.5 * learningConcepts, concepts.length)
    + 25 * ratio(masteredFlashcards, flashcards.length)
    + 25 * quizRatio
    + 10 * ratio(prereqUnderstood, prereqTotal),
  );
  const weakestConcepts: ConceptNode[] = concepts.filter(({ mastery }) => mastery !== 'mastered')
    .sort((first, second) => MASTERY_ORDER[first.mastery] - MASTERY_ORDER[second.mastery]);

  return {
    readinessScore,
    masteredConcepts,
    learningConcepts,
    weakConcepts: concepts.length - masteredConcepts - learningConcepts,
    totalConcepts: concepts.length,
    dueFlashcards: flashcards.filter(isFlashcardPending).length,
    masteredFlashcards,
    totalFlashcards: flashcards.length,
    quizAttempted,
    quizCorrect,
    quizAccuracy: Math.round(quizRatio * 100),
    prereqUnderstood,
    prereqTotal,
    weakestConcepts,
  };
}

export function recomputeConceptMastery(course: Course, conceptId: string): MasteryLevel {
  const concept = course.concepts.find(({ id }) => id === conceptId);
  if (!concept) return 'weak';

  const quizResults = course.quizzes.filter((quiz) => quiz.conceptId === conceptId && quiz.lastResult !== undefined);
  const reviewedCards = course.flashcards.filter((card) => card.conceptId === conceptId && card.status !== 'new');
  const correct = quizResults.filter(({ lastResult }) => lastResult === 'correct').length;
  const wrong = quizResults.filter(({ lastResult }) => lastResult === 'wrong').length;
  const mastered = reviewedCards.filter(({ status }) => status === 'mastered').length;
  const hasAgainCard = reviewedCards.some(({ status }) => status === 'again');
  const { total, understood } = countPrerequisiteProgress(concept.prerequisites);

  if (quizResults.length === 0 && reviewedCards.length === 0 && understood === 0) return concept.mastery;
  // Preserve explicit user-marked mastery unless a wrong quiz answer or 'again' card reveals a real gap
  if (concept.mastery === 'mastered' && wrong === 0 && !hasAgainCard) {
    return 'mastered';
  }
  if ((correct > 0 || mastered > 0) && correct === quizResults.length
    && mastered === reviewedCards.length && understood === total) return 'mastered';
  if (correct > 0 || mastered > 0 || understood > 0 || reviewedCards.some(({ status }) => status === 'hard')) {
    return 'learning';
  }
  return 'weak';
}
