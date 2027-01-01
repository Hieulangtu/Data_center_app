import { useCallback, useMemo } from 'react';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { schedule } from './srs.ts';
import type { Grade } from './srs.ts';
import type { ProgressData, Saved } from './merge.ts';

const today = () => new Date().toISOString().slice(0, 10);


interface ProgressState extends ProgressData {
  saves: Record<string, Saved>;
  save: (key: string, data: unknown) => void;
  setLessonDone: (id: string, done: boolean) => void;
  review: (questionId: string, grade: Grade) => void;
  exportJson: () => string;
  importJson: (json: string) => boolean;
  reset: () => void;
}

const empty = { lessonsDone: {}, cards: {}, studyDays: [], saves: {} };
const addDay = (days: string[]) => (days.includes(today()) ? days : [...days, today()]);

export const useProgress = create<ProgressState>()(
  persist(
    (set, get) => ({
      ...empty,
      setLessonDone: (id, done) =>
        set((s) => {
          const lessonsDone = { ...s.lessonsDone };
          if (done) lessonsDone[id] = Date.now();
          else delete lessonsDone[id];
          return { lessonsDone, studyDays: done ? addDay(s.studyDays) : s.studyDays };
        }),
      review: (questionId, grade) =>
        set((s) => ({
          cards: { ...s.cards, [questionId]: schedule(s.cards[questionId], grade, Date.now()) },
          studyDays: addDay(s.studyDays),
        })),
      save: (key, data) => set((s) => ({ saves: { ...s.saves, [key]: { t: Date.now(), data } }, studyDays: addDay(s.studyDays) })),
      exportJson: () => {
        const { lessonsDone, cards, studyDays, saves } = get();
        return JSON.stringify({ app: 'mat-cat', version: 1, lessonsDone, cards, studyDays, saves }, null, 2);
      },
      importJson: (json) => {
        try {
          const d = JSON.parse(json) as Partial<ProgressData> & { app?: string };
          if (d.app !== 'mat-cat' || typeof d.lessonsDone !== 'object' || typeof d.cards !== 'object') return false;
          set({ lessonsDone: d.lessonsDone ?? {}, cards: d.cards ?? {}, studyDays: Array.isArray(d.studyDays) ? d.studyDays : [], saves: typeof d.saves === 'object' && d.saves !== null ? d.saves : {} });
          return true;
        } catch {
          return false;
        }
      },
      reset: () => set({ ...empty }),
    }),
    {
      name: 'mat-cat-progress-v1',
      version: 1,
      partialize: (s) => ({ lessonsDone: s.lessonsDone, cards: s.cards, studyDays: s.studyDays, saves: s.saves }),
    },
  ),
);

/** Trạng thái của một xưởng thực hành, tự lưu cùng tiến độ học. Chưa từng lưu thì dùng init(). */
export function useSaved<T>(key: string, init: () => T): [T, (next: T | ((prev: T) => T)) => void] {
  const raw = useProgress((s) => s.saves[key]);
  // oxlint-disable-next-line react-hooks/exhaustive-deps
  const first = useMemo(() => init(), [key]);
  const set = useCallback((next: T | ((prev: T) => T)) => {
    const st = useProgress.getState();
    const prev = (st.saves[key]?.data as T | undefined) ?? first;
    st.save(key, typeof next === 'function' ? (next as (p: T) => T)(prev) : next);
  }, [key, first]);
  return [(raw?.data as T | undefined) ?? first, set];
}

/** Số ngày học liên tiếp tính đến hôm nay (hoặc hôm qua nếu hôm nay chưa học). */
export function streak(days: string[]): number {
  if (days.length === 0) return 0;
  const set = new Set(days);
  const d = new Date();
  if (!set.has(d.toISOString().slice(0, 10))) d.setDate(d.getDate() - 1);
  let n = 0;
  while (set.has(d.toISOString().slice(0, 10))) {
    n++;
    d.setDate(d.getDate() - 1);
  }
  return n;
}
