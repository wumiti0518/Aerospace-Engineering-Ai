// SM-2 Spaced Repetition Algorithm

import { ReviewData } from '../types';

export function calculateSm2(
  quality: number, // 0-5
  previousData?: ReviewData
): Omit<ReviewData, 'cardId' | 'history'> {
  let repetition = previousData ? previousData.repetition : 0;
  let interval = previousData ? previousData.interval : 1;
  let efactor = previousData ? previousData.efactor : 2.5;

  if (quality >= 3) {
    if (repetition === 0) {
      interval = 1;
    } else if (repetition === 1) {
      interval = 6;
    } else {
      interval = Math.round(interval * efactor);
    }
    repetition += 1;
  } else {
    repetition = 0;
    interval = 1;
  }

  efactor = efactor + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02));
  if (efactor < 1.3) {
    efactor = 1.3;
  }

  const nextReviewDate = Date.now() + interval * 24 * 60 * 60 * 1000;

  return {
    repetition,
    interval,
    efactor,
    nextReviewDate
  };
}
