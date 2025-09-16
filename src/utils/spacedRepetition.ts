import type { Word, WordProgress } from '../types';

const REVIEW_INTERVALS_HOURS = [4, 12, 24, 72, 168, 336];
const INCORRECT_INTERVAL_HOURS = 6;

function hoursToMs(hours: number): number {
  return hours * 60 * 60 * 1000;
}

function calculateNextReviewTime(level: number, correct: boolean): string {
  const now = Date.now();
  const interval = correct
    ? REVIEW_INTERVALS_HOURS[Math.min(level, REVIEW_INTERVALS_HOURS.length - 1)]
    : INCORRECT_INTERVAL_HOURS;
  return new Date(now + hoursToMs(interval)).toISOString();
}

export function buildInitialProgress(word: Word): WordProgress {
  const now = new Date().toISOString();
  return {
    wordId: word.id,
    word: word.term,
    nextReviewTime: calculateNextReviewTime(0, false),
    reviewCount: 0,
    correctCount: 0,
    lastCorrect: false,
    masteryLevel: 0,
    learnedTime: now,
  };
}

export function updateProgressRecord(
  word: Word,
  current: WordProgress | undefined,
  correct: boolean,
): WordProgress {
  const base = current ?? buildInitialProgress(word);
  const masteryLevel = correct
    ? Math.min(5, base.masteryLevel + 1)
    : Math.max(0, base.masteryLevel - 1);

  return {
    ...base,
    masteryLevel,
    reviewCount: base.reviewCount + 1,
    correctCount: correct ? base.correctCount + 1 : base.correctCount,
    lastCorrect: correct,
    nextReviewTime: calculateNextReviewTime(masteryLevel, correct),
  };
}
