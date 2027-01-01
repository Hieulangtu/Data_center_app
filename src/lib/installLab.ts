// Logic thuần của xưởng "Lắp một thiết bị": hình học lỗ bắt theo EIA-310, mức nâng, chấm từng bước.

/** Tâm ba lỗ trong một U tính từ mép dưới của U (mm): 6,35 - 22,225 - 38,1. Khoảng cách 15,875 - 15,875 - 12,7. */
export const HOLES_MM = [6.35, 22.225, 38.1] as const;
export const U_MM = 44.45;
/** Độ cao tâm lỗ so với mép dưới U1 */
export const holeMm = (u: number, hole: 0 | 1 | 2) => (u - 1) * U_MM + HOLES_MM[hole];

export type Post = 'fl' | 'fr' | 'rl' | 'rr';
export const POST_NAME: Record<Post, string> = { fl: 'Trước trái', fr: 'Trước phải', rl: 'Sau trái', rr: 'Sau phải' };
/** Khóa lỗ: "u:hole" */
export type HoleKey = string;
export const hk = (u: number, hole: number): HoleKey => `${u}:${hole}`;

export type Mount = 'rail' | 'ears';
export interface Job {
  id: string;
  title: string;
  ticket: string;
  device: string;
  u: number;
  h: number;
  kg: number;
  mount: Mount;
  /** Cổng, nguồn để hỏi ở bước đấu cáp */
  cables: { id: string; port: string; answer: string }[];
  note: string;
}

/** Dải cân nặng hay in trên nhãn cảnh báo nâng (Lenovo S036: 18-32 kg, 32-55 kg, trên 55 kg). */
export type Lift = 'one' | 'two' | 'three' | 'device';
export const LIFT_NAME: Record<Lift, string> = { one: 'Một người', two: 'Hai người', three: 'Ba người', device: 'Xe nâng thiết bị và người được huấn luyện' };
export function liftFor(kg: number): Lift {
  return kg < 18 ? 'one' : kg < 32 ? 'two' : kg < 55 ? 'three' : 'device';
}
const LIFT_RANK: Record<Lift, number> = { one: 1, two: 2, three: 3, device: 4 };
export function judgeLift(kg: number, pick: Lift): { ok: boolean; text: string } {
  const need = liftFor(kg);
  if (LIFT_RANK[pick] < LIFT_RANK[need]) return { ok: false, text: `${kg} kg thuộc dải cần ${LIFT_NAME[need].toLowerCase()}. Nâng thiếu người dễ chấn thương lưng và rơi máy.` };
  if (pick === need) return { ok: true, text: `Đúng với ${kg} kg. Vẫn phải đọc nhãn cảnh báo trên chính thiết bị.` };
  return { ok: true, text: `An toàn, dư hơn mức cần cho ${kg} kg. Khi có xe nâng rảnh thì cứ dùng.` };
}

/** Lỗ cần bắt. Ray: chốt trên và dưới của U thấp nhất, ở cả bốn trụ. Tai bắt vít (1U): lỗ trên và dưới của U đó, hai trụ trước. */
export function requiredHoles(job: Job): { posts: Post[]; holes: HoleKey[] } {
  return { posts: job.mount === 'rail' ? ['fl', 'fr', 'rl', 'rr'] : ['fl', 'fr'], holes: [hk(job.u, 0), hk(job.u, 2)] };
}

export type HoleVerdict = 'ok' | 'empty' | 'count' | 'cross' | 'shift' | 'wrongU';
/** Chấm một trụ. 'cross' là lỗi kinh điển: hai lỗ nằm ở hai U khác nhau. */
export function judgePost(job: Job, picked: HoleKey[]): HoleVerdict {
  const { holes } = requiredHoles(job);
  if (picked.length === 0) return 'empty';
  if (picked.length !== holes.length) return 'count';
  if (holes.every((x) => picked.includes(x))) return 'ok';
  const us = new Set(picked.map((x) => x.split(':')[0]));
  if (us.size > 1) return 'cross';
  return us.has(String(job.u)) ? 'shift' : 'wrongU';
}
export const HOLE_TEXT: Record<HoleVerdict, string> = {
  ok: 'Đúng lỗ.',
  empty: 'Chưa chọn lỗ nào.',
  count: 'Cần đúng hai lỗ.',
  cross: 'Hai lỗ nằm ở hai U khác nhau. Ranh giới U nằm giữa hai lỗ gần nhau nhất (12,7 mm), không phải giữa hai lỗ xa nhau.',
  shift: 'Đúng U nhưng sai lỗ: cần lỗ trên cùng và dưới cùng của U, chừa lỗ giữa.',
  wrongU: 'Sai U so với phiếu việc.',
};
/** Độ lệch giữa các trụ (U). Khác 0 nghĩa là ray nghiêng, máy không trượt vào được. */
export function tilt(picks: Partial<Record<Post, HoleKey[]>>): number {
  const us = Object.values(picks).filter((x) => x && x.length > 0).map((x) => Math.min(...x!.map((h) => Number(h.split(':')[0]))));
  return us.length < 2 ? 0 : Math.max(...us) - Math.min(...us);
}

export interface Option { id: string; text: string; good: boolean; why: string }
/** Chấm câu chọn nhiều: trả về mục chọn sai và mục bỏ sót. */
export function judgeMulti(options: Option[], picked: string[]): { wrong: Option[]; missed: Option[]; ok: boolean } {
  const wrong = options.filter((o) => picked.includes(o.id) && !o.good);
  const missed = options.filter((o) => !picked.includes(o.id) && o.good);
  return { wrong, missed, ok: wrong.length === 0 && missed.length === 0 };
}
/** Chấm câu xếp thứ tự: vị trí đầu tiên sai, hoặc -1 nếu đúng hết. */
export const firstWrong = (answer: string[], picked: string[]) => picked.findIndex((x, i) => x !== answer[i]);

/** Điểm: 100, trừ 6 cho mỗi lần kiểm tra chưa đạt, 10 nếu lỗi gây nguy hiểm cho người. Không dưới 0. */
export const score = (misses: number, unsafe: number) => Math.max(0, 100 - misses * 6 - unsafe * 10);
