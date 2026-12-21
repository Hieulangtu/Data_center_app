export type Grade = 'again' | 'hard' | 'good' | 'easy';

export interface CardState {
  ease: number;
  /** ngày */
  interval: number;
  reps: number;
  lapses: number;
  /** thời điểm đến hạn (ms) */
  due: number;
  last: number;
}

const DAY = 24 * 60 * 60 * 1000;
const TEN_MIN = 10 * 60 * 1000;

/** Lập lịch ôn tập kiểu SM-2 rút gọn. Hàm thuần. */
export function schedule(prev: CardState | undefined, grade: Grade, now: number): CardState {
  const s: CardState = prev ?? { ease: 2.5, interval: 0, reps: 0, lapses: 0, due: now, last: now };
  let { ease, interval, reps, lapses } = s;

  if (grade === 'again') {
    return { ease: Math.max(1.3, ease - 0.2), interval: 0, reps: 0, lapses: lapses + 1, due: now + TEN_MIN, last: now };
  }
  if (grade === 'hard') {
    interval = Math.max(1, Math.round(Math.max(interval, 1) * 1.2));
    ease = Math.max(1.3, ease - 0.15);
  } else if (grade === 'good') {
    interval = reps === 0 ? 1 : reps === 1 ? 3 : Math.round(interval * ease);
  } else {
    interval = reps === 0 ? 3 : Math.round(Math.max(interval, 1) * ease * 1.3);
    ease += 0.15;
  }
  return { ease, interval, reps: reps + 1, lapses, due: now + interval * DAY, last: now };
}

export const isDue = (c: CardState | undefined, now: number) => c !== undefined && c.due <= now;
/** Coi là đã thuộc khi khoảng cách ôn ≥ 21 ngày. */
export const isMature = (c: CardState | undefined) => c !== undefined && c.interval >= 21;
