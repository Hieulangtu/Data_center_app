import type { CardState } from './srs.ts';

export interface ProgressData {
  lessonsDone: Record<string, number>;
  cards: Record<string, CardState>;
  studyDays: string[];
  /** Bản dựng và kết quả ở mục Thực hành: khóa là tên xưởng và đề bài, t là lúc lưu. Dữ liệu cũ không có trường này. */
  saves?: Record<string, Saved>;
}
export interface Saved { t: number; data: unknown }

/**
 * Gộp tiến độ lưu trong trình duyệt với tiến độ trên máy chủ (hàm thuần).
 * - Bài đã học: hợp của hai bên, lấy mốc thời gian mới hơn.
 * - Thẻ ôn tập: với mỗi thẻ lấy bản được ôn gần nhất.
 * - Ngày học: hợp của hai bên.
 * - Bản dựng thực hành: với mỗi khóa lấy bản lưu sau cùng.
 */
export function mergeProgress(a: ProgressData, b: ProgressData): ProgressData {
  const lessonsDone: Record<string, number> = { ...a.lessonsDone };
  for (const [id, t] of Object.entries(b.lessonsDone)) lessonsDone[id] = Math.max(lessonsDone[id] ?? 0, t);

  const cards: Record<string, CardState> = { ...a.cards };
  for (const [id, c] of Object.entries(b.cards)) {
    const mine = cards[id];
    if (!mine || c.last > mine.last) cards[id] = c;
  }

  const studyDays = [...new Set([...a.studyDays, ...b.studyDays])].sort();
  const saves: Record<string, Saved> = { ...a.saves };
  for (const [id, s] of Object.entries(b.saves ?? {})) {
    const mine = saves[id];
    if (!mine || s.t > mine.t) saves[id] = s;
  }
  return { lessonsDone, cards, studyDays, saves };
}

export const sameProgress = (a: ProgressData, b: ProgressData) => JSON.stringify(a) === JSON.stringify(b);
