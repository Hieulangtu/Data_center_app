import type { Storm } from '../content/storms.ts';

/** Nhóm do người học tự đặt: A, B, C; 'noise' là không cần xử lý lúc này. */
export type Bucket = 'A' | 'B' | 'C' | 'noise';
export const GROUPS: Exclude<Bucket, 'noise'>[] = ['A', 'B', 'C'];
export type Assign = Readonly<Record<string, Bucket>>;
export type Group = Exclude<Bucket, 'noise'>;

export const secondsOf = (at: string): number => {
  const [h = 0, m = 0, s = 0] = at.split(':').map(Number);
  return h * 3600 + m * 60 + s;
};

/**
 * Ghép nhóm của người học với sự cố thật sao cho trúng nhiều cảnh báo nhất.
 * Tên nhóm A, B, C không mang nghĩa, nên không được chấm theo tên.
 */
export function matchGroups(storm: Storm, assign: Assign): Partial<Record<Group, string>> {
  const keys = storm.incidents.map((i) => i.key);
  const hits = (g: Group, k: string) => storm.alerts.filter((a) => assign[a.id] === g && a.inc === k).length;
  let best: Partial<Record<Group, string>> = {};
  let bestScore = 0;
  const walk = (gi: number, used: string[], cur: Partial<Record<Group, string>>, score: number) => {
    if (gi === GROUPS.length) {
      if (score > bestScore) { bestScore = score; best = cur; }
      return;
    }
    const g = GROUPS[gi]!;
    walk(gi + 1, used, cur, score);
    for (const k of keys) {
      const h = hits(g, k);
      if (!used.includes(k) && h > 0) walk(gi + 1, [...used, k], { ...cur, [g]: k }, score + h);
    }
  };
  walk(0, [], {}, 0);
  return best;
}

export interface StormAnswer {
  assign: Assign;
  /** cảnh báo gốc người học chọn cho từng nhóm */
  roots: Readonly<Partial<Record<Group, string>>>;
  /** nhóm xử lý trước */
  first: Group | null;
  action: number | null;
}
export interface StormResult {
  map: Partial<Record<Group, string>>;
  ok: Record<string, boolean>;
  correct: number;
  /** cảnh báo thật bị coi là nhiễu */
  missed: string[];
  /** nhiễu bị coi là sự cố */
  chased: string[];
  rootOk: Record<string, boolean>;
  firstOk: boolean;
  parts: { group: number; root: number; order: number; action: number };
  total: number;
}
export const PART_MAX = { group: 50, root: 20, order: 15, action: 15 } as const;

export function scoreStorm(storm: Storm, ans: StormAnswer): StormResult {
  const map = matchGroups(storm, ans.assign);
  const ok: Record<string, boolean> = {};
  const missed: string[] = [];
  const chased: string[] = [];
  for (const a of storm.alerts) {
    const b = ans.assign[a.id];
    ok[a.id] = b === 'noise' ? a.inc === 'noise' : b !== undefined && map[b] === a.inc;
    if (b === 'noise' && a.inc !== 'noise') missed.push(a.id);
    if (b !== undefined && b !== 'noise' && a.inc === 'noise') chased.push(a.id);
  }
  const correct = Object.values(ok).filter(Boolean).length;
  const rootOk: Record<string, boolean> = {};
  for (const i of storm.incidents) {
    const g = GROUPS.find((x) => map[x] === i.key);
    rootOk[i.key] = g !== undefined && ans.roots[g] === i.root;
  }
  const top = storm.incidents.find((i) => i.order === 1)!;
  const firstOk = ans.first !== null && map[ans.first] === top.key;
  const verdict = ans.action === null ? 'bad' : storm.actions[ans.action]?.verdict ?? 'bad';
  const parts = {
    group: Math.round((PART_MAX.group * correct) / storm.alerts.length),
    root: Math.round((PART_MAX.root * Object.values(rootOk).filter(Boolean).length) / storm.incidents.length),
    order: firstOk ? PART_MAX.order : 0,
    action: verdict === 'best' ? PART_MAX.action : verdict === 'ok' ? 7 : 0,
  };
  return { map, ok, correct, missed, chased, rootOk, firstOk, parts, total: parts.group + parts.root + parts.order + parts.action };
}
