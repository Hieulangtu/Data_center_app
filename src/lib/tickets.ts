// Logic thuần của chế độ ticket NOC: đồng hồ ca, hàng đợi và chấm điểm. Không phụ thuộc React để dễ kiểm thử.
import { HANDLE_MINUTES, RESPONSE_LIMIT } from '../content/tickets.ts';
import type { Owner, Prio, Shift, Ticket } from '../content/tickets.ts';

export interface Pick { prio: Prio; owner: Owner; action: number }
export interface Done extends Pick { start: number; end: number }

export const MAX_PER_TICKET = 12;

/** Đổi số phút kể từ đầu ca sang giờ trong ngày, ví dụ ('02:00', 7) thành '02:07'. */
export function clockLabel(start: string, minutes: number): string {
  const [h, m] = start.split(':').map(Number) as [number, number];
  const total = h * 60 + m + Math.floor(minutes);
  const hh = Math.floor(total / 60) % 24;
  const mm = total % 60;
  return `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
}

/** Thời điểm hết hạn phản hồi (phút kể từ đầu ca), hoặc null nếu mức này không bị tính hạn. */
export function deadlineOf(t: Ticket): number | null {
  const limit = RESPONSE_LIMIT[t.priority];
  return limit === null ? null : t.arrive + limit;
}

/** Các ticket đã đến và chưa xử lý ở thời điểm `clock`. */
export function waiting(shift: Shift, clock: number, doneIds: ReadonlySet<string>): Ticket[] {
  return shift.tickets.filter((t) => t.arrive <= clock && !doneIds.has(t.id)).sort((a, b) => a.arrive - b.arrive);
}

/** Giờ bắt đầu ca: lúc có ticket đầu tiên. */
export function initialClock(shift: Shift): number {
  return Math.min(...shift.tickets.map((t) => t.arrive));
}

/** Sau khi xử lý một ticket xong ở `end`: nếu hàng đợi trống mà còn ticket chưa đến thì nhảy đến lúc nó đến. */
export function nextClock(shift: Shift, end: number, doneIds: ReadonlySet<string>): number {
  if (waiting(shift, end, doneIds).length > 0) return end;
  const pending = shift.tickets.filter((t) => !doneIds.has(t.id));
  if (pending.length === 0) return end;
  return Math.max(end, Math.min(...pending.map((t) => t.arrive)));
}

export type PrioKind = 'exact' | 'over' | 'under';
export interface PrioScore { pts: number; kind: PrioKind; diff: number; danger: boolean }

/**
 * Chấm mức ưu tiên. Đúng: 4. Cao hơn đúng một bậc (làm quá): 2. Thấp hơn đúng một bậc: 1 (đánh giá thấp nguy hiểm hơn đánh giá cao).
 * Lệch từ hai bậc trở lên: 0; nếu là đánh giá thấp thì gắn cờ nguy hiểm.
 */
export function scorePriority(chosen: Prio, correct: Prio): PrioScore {
  const diff = chosen - correct; // dương = chọn thấp hơn đúng (đánh giá thấp)
  if (diff === 0) return { pts: 4, kind: 'exact', diff, danger: false };
  if (diff === -1) return { pts: 2, kind: 'over', diff, danger: false };
  if (diff === 1) return { pts: 1, kind: 'under', diff, danger: false };
  return { pts: 0, kind: diff < 0 ? 'over' : 'under', diff, danger: diff >= 2 };
}

export interface TicketScore {
  prio: PrioScore;
  owner: number;
  action: number;
  timely: number;
  late: boolean;
  deadline: number | null;
  total: number;
}

export function scoreTicket(t: Ticket, d: Done): TicketScore {
  const prio = scorePriority(d.prio, t.priority);
  const owner = d.owner === t.owner ? 2 : t.alsoOk?.includes(d.owner) ? 1 : 0;
  const v = t.actions[d.action]?.verdict;
  const action = v === 'best' ? 4 : v === 'ok' ? 2 : 0;
  const deadline = deadlineOf(t);
  const late = deadline !== null && d.end > deadline;
  const timely = late ? 0 : 2;
  return { prio, owner, action, timely, late, deadline, total: prio.pts + owner + action + timely };
}

export interface ShiftScore {
  total: number;
  max: number;
  pct: number;
  byPart: { prio: number; owner: number; action: number; timely: number };
  maxPart: { prio: number; owner: number; action: number; timely: number };
  late: number;
  danger: number;
}

export function scoreShift(shift: Shift, done: Readonly<Record<string, Done>>): ShiftScore {
  const byPart = { prio: 0, owner: 0, action: 0, timely: 0 };
  let late = 0;
  let danger = 0;
  let n = 0;
  for (const t of shift.tickets) {
    const d = done[t.id];
    if (!d) continue;
    n++;
    const s = scoreTicket(t, d);
    byPart.prio += s.prio.pts;
    byPart.owner += s.owner;
    byPart.action += s.action;
    byPart.timely += s.timely;
    if (s.late) late++;
    if (s.prio.danger) danger++;
  }
  const total = byPart.prio + byPart.owner + byPart.action + byPart.timely;
  const max = n * MAX_PER_TICKET;
  return { total, max, pct: max === 0 ? 0 : Math.round((total / max) * 100), byPart, maxPart: { prio: n * 4, owner: n * 2, action: n * 4, timely: n * 2 }, late, danger };
}

/** Chạy mô phỏng một ca với một chiến lược chọn ticket kế tiếp và chọn đáp án đúng. Dùng cho kiểm thử thiết kế. */
export function simulate(shift: Shift, pick: (queue: Ticket[]) => Ticket): { order: string[]; done: Record<string, Done> } {
  const done: Record<string, Done> = {};
  const ids = new Set<string>();
  let clock = initialClock(shift);
  while (ids.size < shift.tickets.length) {
    const q = waiting(shift, clock, ids);
    const t = pick(q);
    const best = Math.max(0, t.actions.findIndex((a) => a.verdict === 'best'));
    const end = clock + HANDLE_MINUTES;
    done[t.id] = { prio: t.priority, owner: t.owner, action: best, start: clock, end };
    ids.add(t.id);
    clock = nextClock(shift, end, ids);
  }
  return { order: Object.keys(done), done };
}
