/* Phòng điều tra: dữ liệu vụ việc, lọc nhật ký, chấm câu trả lời, dựng dòng thời gian. Hàm thuần, có test. */

export interface EvRow { id: string; c: string[] }
export interface Evidence {
  id: string;
  name: string;
  /** Lấy từ máy hay hệ thống nào */
  from: string;
  /** Công cụ hoặc lệnh đã tạo ra bảng này */
  tool: string;
  /** Lệch so với UTC của cột thời gian, tính bằng phút (+07 là 420). null: bảng không có thời gian */
  tz: number | null;
  cols: string[];
  rows: EvRow[];
  /** Điều cần biết khi đọc nguồn này */
  note: string;
}
interface AskBase { id: string; title: string; hint: string; explain: string; proof: string[] }
export interface AskText extends AskBase { kind: 'text'; accept: string[]; placeholder: string }
export interface AskOption { text: string; ok: boolean; why: string }
export interface AskPick extends AskBase { kind: 'pick' | 'multi'; options: AskOption[] }
export type Ask = AskText | AskPick;
export interface CaseFile {
  id: string;
  title: string;
  level: string;
  minutes: number;
  /** Cuộc gọi hay cảnh báo mở đầu */
  brief: string;
  goal: string;
  assets: [string, string, string][];
  evidence: Evidence[];
  stages: { title: string; asks: Ask[] }[];
  reportChecks: string[];
  report: string;
  attack: [string, string, string][];
  lessons: string[];
  links: [string, string][];
}
export interface CaseState {
  done: string[];
  wrong: number;
  hints: string[];
  pins: string[];
  /** Số phút đồng hồ nguồn chạy nhanh so với giờ chuẩn, do người học tự nhập */
  skew: Record<string, number>;
  report: string;
  reported: boolean;
}
export const emptyCase = (): CaseState => ({ done: [], wrong: 0, hints: [], pins: [], skew: {}, report: '', reported: false });

/** Bảng viết dạng chữ: mỗi dòng một bản ghi, cột cách nhau " | ", dòng cần dẫn chứng bắt đầu bằng "mã# ". */
export function table(evId: string, text: string): EvRow[] {
  return text.trim().split('\n').map((line, i) => {
    const m = /^\s*([a-z0-9]+)# (.*)$/.exec(line);
    return { id: `${evId}:${m ? m[1] : `_${i}`}`, c: (m ? m[2] : line.trim()).split(' | ').map((s) => s.trim()) };
  });
}

const strip = (s: string) => s.toLowerCase().normalize('NFC');

/** Lọc như tìm trong SIEM: các từ cách nhau là VÀ, a|b là HOẶC, -từ là loại bỏ, "cụm từ" giữ nguyên khoảng trắng. */
export function filterRows(rows: EvRow[], query: string): EvRow[] {
  const terms = [...strip(query).matchAll(/(-?)(?:"([^"]+)"|(\S+))/g)]
    .map((m) => ({ not: m[1] === '-', alts: m[2] !== undefined ? [m[2]] : m[3].split('|').filter(Boolean) }))
    .filter((t) => t.alts.length > 0);
  if (terms.length === 0) return rows;
  return rows.filter((r) => {
    const hay = strip(r.c.join('  '));
    return terms.every((t) => t.alts.some((a) => hay.includes(a)) !== t.not);
  });
}

const norm = (s: string) => strip(s).replace(/["'`]/g, '').replace(/\s+/g, ' ').replace(/[.\s]+$/, '').trim();
export const textOk = (ask: AskText, answer: string): boolean => {
  const a = norm(answer);
  return a !== '' && ask.accept.some((x) => norm(x) === a);
};
/** So bộ lựa chọn: đúng khi chọn đủ và không thừa. */
export function pickResult(ask: AskPick, chosen: number[]): { ok: boolean; right: number; need: number; extra: number } {
  const need = ask.options.filter((o) => o.ok).length;
  const right = chosen.filter((i) => ask.options[i]?.ok).length;
  const extra = chosen.length - right;
  return { ok: right === need && extra === 0, right, need, extra };
}

/** Thời gian của một dòng, đổi sang UTC (ms) sau khi trừ phần đồng hồ chạy nhanh. */
export function rowUtc(ev: Evidence, row: EvRow, skewMin = 0): number | null {
  if (ev.tz === null) return null;
  const m = /^(\d{4})-(\d\d)-(\d\d) (\d\d):(\d\d)(?::(\d\d))?/.exec(row.c[0]);
  if (!m) return null;
  return Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5], +(m[6] ?? 0)) - (ev.tz + skewMin) * 60_000;
}
export const fmtUtc = (ms: number): string => new Date(ms).toISOString().slice(0, 19).replace('T', ' ');

export interface TimelineItem { row: EvRow; ev: Evidence; utc: number | null }
export function timeline(c: CaseFile, st: CaseState): TimelineItem[] {
  const out: TimelineItem[] = [];
  for (const ev of c.evidence) for (const row of ev.rows) if (st.pins.includes(row.id)) out.push({ row, ev, utc: rowUtc(ev, row, st.skew[ev.id] ?? 0) });
  return out.sort((a, b) => (a.utc ?? Infinity) - (b.utc ?? Infinity));
}

export const asksOf = (c: CaseFile): Ask[] => c.stages.flatMap((s) => s.asks);
export const caseScore = (st: CaseState): number => Math.max(0, 100 - 3 * st.wrong - 4 * st.hints.length);
export const caseDone = (c: CaseFile, st: CaseState): boolean => st.reported && asksOf(c).every((a) => st.done.includes(a.id));
/** Câu đang mở: làm lần lượt như một cuộc điều tra thật. */
export const currentAsk = (c: CaseFile, st: CaseState): Ask | undefined => asksOf(c).find((a) => !st.done.includes(a.id));
/** Tỷ lệ dòng ghim có ích: dòng nào được dùng làm dẫn chứng ở ít nhất một câu. */
export function pinQuality(c: CaseFile, st: CaseState): { useful: number; total: number; all: number } {
  const key = new Set(asksOf(c).flatMap((a) => a.proof));
  return { useful: st.pins.filter((p) => key.has(p)).length, total: st.pins.length, all: key.size };
}
