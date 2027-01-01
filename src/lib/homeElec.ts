// Logic thuần cho các mô phỏng điện dân dụng. Đây là mô hình để học: số liệu chọn dây là giá trị
// thiên về an toàn để minh họa, khi làm thật phải tra catalogue hãng và điều kiện đi dây.

export const VOLTS = 220;
/** Điện trở suất đồng khi dây đã ấm, Ω·mm²/m */
export const RHO_CU = 0.0225;
export const BREAKERS = [6, 10, 16, 20, 25, 32, 40];
export const WIRES = [
  { mm2: 1.5, maxBreaker: 10 },
  { mm2: 2.5, maxBreaker: 16 },
  { mm2: 4, maxBreaker: 25 },
  { mm2: 6, maxBreaker: 32 },
  { mm2: 10, maxBreaker: 40 },
];
/** Chừa biên để aptomat không nhảy vì tải dao động */
export const MARGIN = 1.15;

export interface BranchInput { powerW: number; cosPhi: number; lengthM: number; maxDropPct?: number }
export interface BranchResult {
  currentA: number;
  breakerA: number | null;
  wireMm2: number | null;
  dropPct: number | null;
  /** Cỡ dây phải tăng vì sụt áp chứ không phải vì dòng điện */
  upsizedForDrop: boolean;
}

export const dropPct = (currentA: number, lengthM: number, mm2: number): number => (2 * RHO_CU * lengthM * currentA) / mm2 / VOLTS * 100;

export function sizeBranch({ powerW, cosPhi, lengthM, maxDropPct = 3 }: BranchInput): BranchResult {
  const currentA = powerW / (VOLTS * cosPhi);
  let rejectedForDrop = false;
  for (const w of WIRES) {
    const breakerA = BREAKERS.find((b) => b >= currentA * MARGIN && b <= w.maxBreaker);
    if (breakerA === undefined) continue;
    const d = dropPct(currentA, lengthM, w.mm2);
    if (d > maxDropPct) { rejectedForDrop = true; continue; }
    return { currentA, breakerA, wireMm2: w.mm2, dropPct: d, upsizedForDrop: rejectedForDrop };
  }
  return { currentA, breakerA: null, wireMm2: null, dropPct: null, upsizedForDrop: rejectedForDrop };
}

/* ---------- Công tắc và đèn ---------- */
export type SwitchMode = 'one' | 'one-wrong' | 'stair';
export interface SwitchState {
  lampOn: boolean;
  /** Đui đèn còn điện pha dù đèn tắt hay không */
  holderLive: boolean;
}

export function switchState(mode: SwitchMode, s1: boolean, s2: boolean): SwitchState {
  if (mode === 'one') return { lampOn: s1, holderLive: s1 };
  if (mode === 'one-wrong') return { lampOn: s1, holderLive: true };
  // Đèn cầu thang: hai công tắc ba cực, đèn sáng khi cả hai cùng chọn một dây chuyển mạch
  const on = s1 === s2;
  return { lampOn: on, holderLive: on };
}

/* ---------- Đo ổ cắm ---------- */
export type SocketFault = 'none' | 'broken-l' | 'broken-n' | 'broken-pe' | 'swapped';
export type Hole = 'L' | 'N' | 'PE';

/** Điện thế so với đất; null là đầu dây bị hở, không nối với đâu */
export function potential(fault: SocketFault, hole: Hole): number | null {
  if (hole === 'PE') return fault === 'broken-pe' ? null : 0;
  if (hole === 'L') return fault === 'broken-l' ? null : fault === 'swapped' ? 0 : VOLTS;
  // Đứt trung tính khi trong mạch còn tải đang cắm: điện pha đi qua tải sang lỗ N
  return fault === 'swapped' || fault === 'broken-n' ? VOLTS : 0;
}

export function voltsBetween(fault: SocketFault, a: Hole, b: Hole): number {
  const va = potential(fault, a);
  const vb = potential(fault, b);
  return va === null || vb === null ? 0 : Math.abs(va - vb);
}

export const penLights = (fault: SocketFault, hole: Hole): boolean => potential(fault, hole) === VOLTS;

/* ---------- Khởi động từ tự giữ ---------- */
export interface StarterInput {
  power: boolean;
  startPressed: boolean;
  stopPressed: boolean;
  /** Rơ-le nhiệt đã tác động */
  tripped: boolean;
  /** Có đấu tiếp điểm tự giữ hay không */
  selfHold: boolean;
}

/** Cuộn hút có điện hay không, biết trạng thái trước đó */
export function starter(prev: boolean, i: StarterInput): boolean {
  return i.power && !i.stopPressed && !i.tripped && (i.startPressed || (i.selfHold && prev));
}
