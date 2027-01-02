import type { Pillar, Question } from '../content/types.ts';
import type { CardState } from './srs.ts';
import type { Grade } from './srs.ts';

/** Vòng phỏng vấn liên tục: chọn câu, chia giờ, chấm. Hàm thuần, không đụng tới giao diện. */

export type RoleId = 'intern' | 'noc' | 'soc' | 'cert';
export interface Role { id: RoleId; label: string; hint: string; modules: string[]; maxLevel: 1 | 2 | 3 }

export const ROLES: Role[] = [
  { id: 'intern', label: 'Thực tập NOC', hint: 'Khái niệm và so sánh về điện, lạnh, mạng, vận hành', modules: ['m0', 'm1', 'm2', 'm3', 'm4'], maxLevel: 2 },
  { id: 'noc', label: 'NOC chính thức', hint: 'Thêm tình huống sự cố, máy chủ, điện nâng cao, thiết kế', modules: ['m0', 'm1', 'm1e', 'm2', 'm3', 'm4', 'm5', 'm6', 'm7'], maxLevel: 3 },
  { id: 'soc', label: 'SOC', hint: 'Phân loại cảnh báo, điều tra, nền mạng', modules: ['m3', 'm4', 'm8', 'm9'], maxLevel: 3 },
  { id: 'cert', label: 'CERT', hint: 'Ứng phó, điều phối, pháp y, hạ tầng data center', modules: ['m8', 'm9', 'm10', 'm11'], maxLevel: 3 },
];

export const MINUTES = [10, 20, 30] as const;

/** Giây được nói cho mỗi mức: khái niệm, so sánh, tình huống. */
export const SECONDS: Record<1 | 2 | 3, number> = { 1: 60, 2: 90, 3: 120 };

export interface Slot { q: Question; seconds: number }

/** Hai câu gần như buổi phỏng vấn nào cũng có. Không thuộc ngân hàng câu hỏi nên không vào thẻ ghi nhớ. */
export const OPENER: Question = {
  id: 'iv-open', pillar: 'ops', level: 2, kind: 'interview',
  q: 'Bạn giới thiệu ngắn về mình và cho biết vì sao chọn làm việc ở data center.',
  shortAnswer: 'Ba ý, mỗi ý một hai câu: bạn là ai và đang học hoặc làm gì; một việc cụ thể bạn đã làm có liên quan (lab, dự án, ca trực); vì sao chọn nơi này và bạn muốn học gì trong vài tháng đầu.',
  pitfalls: ['Đọc lại toàn bộ hồ sơ theo thứ tự năm', 'Chỉ nói "em thích công nghệ" mà không có việc cụ thể', 'Nhận là biết điều mình chưa làm bao giờ'],
};
export const CLOSER: Question = {
  id: 'iv-close', pillar: 'ops', level: 1, kind: 'interview',
  q: 'Bạn có câu hỏi nào cho chúng tôi không?',
  shortAnswer: 'Luôn có ít nhất hai câu về công việc. Ví dụ: một ca trực ở đây có mấy người và bàn giao thế nào; người mới được kèm trong bao lâu trước khi trực độc lập; loại sự cố nào gặp nhiều nhất; ai là người quyết định khi có P1.',
  pitfalls: ['"Dạ không ạ"', 'Hỏi thứ đã ghi rõ trên trang web công ty'],
};
export const isBookend = (id: string) => id === OPENER.id || id === CLOSER.id;

/** Câu phỏng vấn hợp với vị trí. Câu gắn thẻ thiết bị (không có bài) thuộc nền chung của NOC. */
export function poolFor(role: Role, questions: Question[], moduleOf: (lessonId: string) => string | undefined): Question[] {
  return questions.filter((q) => {
    if (q.kind !== 'interview' || q.level > role.maxLevel) return false;
    const m = q.lessonId ? moduleOf(q.lessonId) : undefined;
    return m ? role.modules.includes(m) : role.id === 'intern' || role.id === 'noc';
  });
}

function shuffle<T>(arr: T[], rnd: () => number): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/**
 * Xếp một vòng vừa với số phút: mở đầu, các câu chuyên môn từ dễ tới khó, câu kết.
 * Ưu tiên câu từng trả lời chưa tốt, rồi câu chưa gặp, rồi câu lâu chưa gặp; xoay vòng giữa các mảng.
 */
export function buildRound(pool: Question[], cards: Record<string, CardState>, minutes: number, rnd: () => number = Math.random): Slot[] {
  const rank = (q: Question) => {
    const c = cards[q.id];
    if (!c) return 1;
    return c.reps === 0 ? 0 : 2;
  };
  const groups = new Map<Pillar, Question[]>();
  for (const q of shuffle(pool, rnd)) groups.set(q.pillar, [...(groups.get(q.pillar) ?? []), q]);
  const queues = shuffle([...groups.values()], rnd).map((g) => g.sort((a, b) => rank(a) - rank(b) || (cards[a.id]?.last ?? 0) - (cards[b.id]?.last ?? 0)));

  let left = minutes * 60 - SECONDS[OPENER.level] - SECONDS[CLOSER.level];
  const picked: Question[] = [];
  for (let moved = true; moved;) {
    moved = false;
    for (const queue of queues) {
      const at = queue.findIndex((q) => SECONDS[q.level] <= left);
      if (at < 0) continue;
      const [q] = queue.splice(at, 1);
      picked.push(q);
      left -= SECONDS[q.level];
      moved = true;
    }
  }
  picked.sort((a, b) => a.level - b.level);
  return [OPENER, ...picked, CLOSER].map((q) => ({ q, seconds: SECONDS[q.level] }));
}

export interface Answer { id: string; used: number; seconds: number; cut: boolean; grade?: Grade }

export type Pace = 'cut' | 'short' | 'ok';
/** Bị ngắt vì hết giờ; quá ngắn khi dùng chưa tới một phần tư thời gian; còn lại là vừa. */
export const paceOf = (a: Answer): Pace => (a.cut ? 'cut' : a.used < a.seconds / 4 ? 'short' : 'ok');

export interface RoundResult { at: number; role: RoleId; minutes: number; good: number; ok: number; bad: number; cut: number; total: number }

export function summarize(answers: Answer[], role: RoleId, minutes: number, at: number): RoundResult {
  const n = (g: Grade) => answers.filter((a) => a.grade === g).length;
  return { at, role, minutes, good: n('good'), ok: n('hard'), bad: n('again'), cut: answers.filter((a) => a.cut).length, total: answers.length };
}

export const mmss = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
