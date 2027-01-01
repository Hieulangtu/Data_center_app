// Logic thuần của xưởng "Dựng tủ rack": đặt thiết bị theo U, đấu điện A/B, đấu mạng, kiểm tra và thử sự cố.
// Thiết bị là loại tiêu biểu, thông số MINH HỌA (không phải của model cụ thể). Việc thật phải tra datasheet.

/* ---------- Hằng số ---------- */
/** Chiều cao 1U theo EIA-310 (mm) */
export const U_MM = 44.45;
/** Điện áp pha - trung tính (V) */
export const VOLT = 230;
/** Mức tải liên tục dùng khi lập kế hoạch: 80% định mức (nguyên tắc phổ biến, hãng và địa phương có thể khác) */
export const PLAN = 0.8;
/** Khoảng chừa phía sau cho phích cắm, cáp, PDU dọc (mm), số minh họa */
export const REAR_ROOM = 220;
export const RACK_U = 42;

export type Plug = 'C14' | 'C20';
export type Air = 'f2b' | 'b2f' | 'none';
export type GearKind = 'server' | 'storage' | 'gpu' | 'leaf' | 'oob' | 'patch' | 'organizer';

export interface Gear {
  id: string;
  name: string;
  kind: GearKind;
  u: number;
  kg: number;
  /** Chiều sâu thân máy (mm) */
  depth: number;
  /** Công suất dùng để lập kế hoạch (W) */
  watts: number;
  psu: number;
  /** Số nguồn tối thiểu phải sống để máy chạy */
  psuNeed: number;
  plug: Plug;
  /** Hướng gió khi lắp theo chiều mặc định */
  air: Air;
  /** Số cổng mạng dữ liệu cần đấu */
  nic: number;
  mgmt: boolean;
  /** Số cổng nếu là switch */
  ports: number;
  note: string;
}

export const GEAR: Gear[] = [
  { id: 'srv1u', name: 'Máy chủ 1U', kind: 'server', u: 1, kg: 18, depth: 760, watts: 450, psu: 2, psuNeed: 1, plug: 'C14', air: 'f2b', nic: 2, mgmt: true, ports: 0, note: 'Hai CPU, hai nguồn. Loại phổ biến nhất.' },
  { id: 'srv2u', name: 'Máy chủ 2U', kind: 'server', u: 2, kg: 30, depth: 800, watts: 750, psu: 2, psuNeed: 1, plug: 'C14', air: 'f2b', nic: 2, mgmt: true, ports: 0, note: 'Nhiều ổ đĩa và khe mở rộng, hay dùng cho ảo hóa.' },
  { id: 'stor4u', name: 'Tủ đĩa 4U', kind: 'storage', u: 4, kg: 62, depth: 840, watts: 900, psu: 2, psuNeed: 1, plug: 'C14', air: 'f2b', nic: 2, mgmt: true, ports: 0, note: 'Rất nặng khi đủ ổ đĩa: đặt thấp, lắp bằng xe nâng hoặc tháo ổ trước.' },
  { id: 'gpu8u', name: 'Máy chủ GPU 8U', kind: 'gpu', u: 8, kg: 110, depth: 900, watts: 5600, psu: 4, psuNeed: 2, plug: 'C20', air: 'f2b', nic: 2, mgmt: true, ports: 0, note: 'Bốn nguồn C20, cần ít nhất hai nguồn sống. Sâu, nặng và nóng.' },
  { id: 'single', name: 'Máy một nguồn 1U', kind: 'server', u: 1, kg: 12, depth: 500, watts: 200, psu: 1, psuNeed: 1, plug: 'C14', air: 'f2b', nic: 1, mgmt: false, ports: 0, note: 'Thiết bị cũ, một nguồn: mất một nhánh điện là tắt.' },
  { id: 'leafE', name: 'Switch ToR, thổi ra phía cổng', kind: 'leaf', u: 1, kg: 9, depth: 480, watts: 300, psu: 2, psuNeed: 1, plug: 'C14', air: 'f2b', nic: 0, mgmt: true, ports: 48, note: 'Port-side exhaust. Cổng quay ra sau rack thì hút gió lạnh ở mặt trước: đúng chiều.' },
  { id: 'leafI', name: 'Switch ToR, hút vào phía cổng', kind: 'leaf', u: 1, kg: 9, depth: 480, watts: 300, psu: 2, psuNeed: 1, plug: 'C14', air: 'b2f', nic: 0, mgmt: true, ports: 48, note: 'Port-side intake. Cổng quay ra sau rack thì hút khí nóng: ngược chiều.' },
  { id: 'oob', name: 'Switch quản lý 1U', kind: 'oob', u: 1, kg: 4, depth: 300, watts: 60, psu: 1, psuNeed: 1, plug: 'C14', air: 'f2b', nic: 0, mgmt: false, ports: 48, note: 'Mạng ngoài băng (OOB) cho cổng BMC. Thường chỉ có một nguồn.' },
  { id: 'patch', name: 'Patch panel 1U', kind: 'patch', u: 1, kg: 2, depth: 100, watts: 0, psu: 0, psuNeed: 0, plug: 'C14', air: 'none', nic: 0, mgmt: false, ports: 0, note: 'Điểm kết cuối cáp đi ra ngoài rack. Không dùng điện.' },
  { id: 'organizer', name: 'Thanh quản lý cáp 1U', kind: 'organizer', u: 1, kg: 1, depth: 80, watts: 0, psu: 0, psuNeed: 0, plug: 'C14', air: 'none', nic: 0, mgmt: false, ports: 0, note: 'Dẫn dây nhảy gọn ở cạnh switch và patch panel.' },
];
export const GEAR_BY_ID: Record<string, Gear> = Object.fromEntries(GEAR.map((g) => [g.id, g]));

/* ---------- PDU ---------- */
export type PduType = '1p32' | '3p16' | '3p32';
export interface Bank { phase: number; amp: number; c13: number; c19: number }
export interface Pdu { id: PduType; name: string; phases: number; inputA: number; banks: Bank[] }

const bank = (phase: number, c13: number, c19: number): Bank => ({ phase, amp: 16, c13, c19 });
export const PDUS: Record<PduType, Pdu> = {
  '1p32': { id: '1p32', name: 'Một pha 32 A', phases: 1, inputA: 32, banks: [bank(0, 10, 2), bank(0, 10, 2)] },
  '3p16': { id: '3p16', name: 'Ba pha 16 A', phases: 3, inputA: 16, banks: [bank(0, 8, 2), bank(1, 8, 2), bank(2, 8, 2)] },
  '3p32': { id: '3p32', name: 'Ba pha 32 A', phases: 3, inputA: 32, banks: [bank(0, 6, 2), bank(1, 6, 2), bank(2, 6, 2), bank(0, 6, 2), bank(1, 6, 2), bank(2, 6, 2)] },
};
/** Công suất định mức của một PDU (W), coi hệ số công suất bằng 1 và ba pha cân bằng */
export const pduWatts = (t: PduType): number => PDUS[t].phases * PDUS[t].inputA * VOLT;

/* ---------- Trạng thái ---------- */
export type Side = 'A' | 'B';
export interface Outlet { pdu: Side; bank: number }
export interface Placed {
  uid: string;
  gear: string;
  /** U thấp nhất thiết bị chiếm; U1 ở dưới cùng */
  u: number;
  /** Lắp quay ngược so với mặc định */
  rev: boolean;
  pwr: (Outlet | null)[];
  net: (string | null)[];
  mgmt: string | null;
  labeled: boolean;
}
export interface Prep { level: boolean; anchor: boolean; earth: boolean }
export interface RackState {
  depth: 1070 | 1200;
  pdu: PduType;
  /** Công suất nhiệt tối đa phòng cấp cho rack này (kW) */
  coolKw: number;
  /** Tải trọng thiết bị cho phép theo đề bài (kg) */
  maxKg: number;
  items: Placed[];
  blanks: number[];
  prep: Prep;
  seq: number;
}

export const emptyRack = (over: Partial<RackState> = {}): RackState => ({
  depth: 1070, pdu: '1p32', coolKw: 8, maxKg: 900, items: [], blanks: [], prep: { level: false, anchor: false, earth: false }, seq: 1, ...over,
});

const gearOf = (p: Placed): Gear => GEAR_BY_ID[p.gear];
export const unitsOf = (p: Placed): number[] => Array.from({ length: gearOf(p).u }, (_, i) => p.u + i);

export function canPlace(s: RackState, gearId: string, u: number, ignore?: string): boolean {
  const g = GEAR_BY_ID[gearId];
  if (!g || u < 1 || u + g.u - 1 > RACK_U) return false;
  return !s.items.some((p) => p.uid !== ignore && u < p.u + gearOf(p).u && p.u < u + g.u);
}

const clearBlanks = (blanks: number[], u: number, h: number) => blanks.filter((b) => b < u || b >= u + h);

export function place(s: RackState, gearId: string, u: number): RackState {
  if (!canPlace(s, gearId, u)) return s;
  const g = GEAR_BY_ID[gearId];
  const item: Placed = { uid: `${gearId}-${s.seq}`, gear: gearId, u, rev: false, pwr: Array<Outlet | null>(g.psu).fill(null), net: Array<string | null>(g.nic).fill(null), mgmt: null, labeled: false };
  return { ...s, items: [...s.items, item], blanks: clearBlanks(s.blanks, u, g.u), seq: s.seq + 1 };
}

export function move(s: RackState, uid: string, u: number): RackState {
  const p = s.items.find((x) => x.uid === uid);
  if (!p || !canPlace(s, p.gear, u, uid)) return s;
  return { ...s, items: s.items.map((x) => (x.uid === uid ? { ...x, u } : x)), blanks: clearBlanks(s.blanks, u, gearOf(p).u) };
}

/** Tháo thiết bị: cáp mạng của máy khác đang cắm vào nó cũng rời ra. */
export function remove(s: RackState, uid: string): RackState {
  return {
    ...s,
    items: s.items.filter((x) => x.uid !== uid).map((x) => ({ ...x, net: x.net.map((n) => (n === uid ? null : n)), mgmt: x.mgmt === uid ? null : x.mgmt })),
  };
}

export const patchItem = (s: RackState, uid: string, over: Partial<Placed>): RackState => ({ ...s, items: s.items.map((x) => (x.uid === uid ? { ...x, ...over } : x)) });

export function emptyUnits(s: RackState): number[] {
  const used = new Set(s.items.flatMap(unitsOf));
  return Array.from({ length: RACK_U }, (_, i) => i + 1).filter((u) => !used.has(u) && !s.blanks.includes(u));
}
export const fillBlanks = (s: RackState): RackState => ({ ...s, blanks: [...s.blanks, ...emptyUnits(s)].sort((a, b) => a - b) });

/* ---------- Số đo ---------- */
export const totalKg = (s: RackState) => s.items.reduce((n, p) => n + gearOf(p).kg, 0);
export const totalWatts = (s: RackState) => s.items.reduce((n, p) => n + gearOf(p).watts, 0);
export const usedU = (s: RackState) => s.items.reduce((n, p) => n + gearOf(p).u, 0);
/** Độ cao trọng tâm của thiết bị tính theo U (giữa thân máy) */
export function gravityU(s: RackState): number {
  const kg = totalKg(s);
  return kg === 0 ? 0 : s.items.reduce((n, p) => n + gearOf(p).kg * (p.u - 1 + gearOf(p).u / 2), 0) / kg;
}
export const effectiveAir = (p: Placed): Air => {
  const a = gearOf(p).air;
  return a === 'none' || !p.rev ? a : a === 'f2b' ? 'b2f' : 'f2b';
};
/** Gợi ý chiều dài dây nhảy (m): đi ngang ra máng, đi dọc theo số U, chừa dự trữ; làm tròn lên cỡ bán sẵn. */
export function patchLength(a: Placed, b: Placed): number {
  const mm = Math.abs(a.u - b.u) * U_MM + 2 * 450 + 300;
  return [1, 1.5, 2, 3, 5].find((m) => m * 1000 >= mm) ?? 5;
}

/* ---------- Mô phỏng điện ---------- */
export interface Fault { a?: boolean; b?: boolean; sw?: string }
export interface BankLoad { amps: number; tripped: boolean }
export interface SimResult {
  powered: Set<string>;
  online: Set<string>;
  banks: Record<Side, BankLoad[]>;
  phases: Record<Side, number[]>;
  pduTripped: Record<Side, boolean>;
  /** Cầu dao đã nhảy trong quá trình dồn tải */
  cascade: string[];
}

/**
 * Tính tải từng nhóm ổ cắm. Các nguồn sống trong một máy chia đều tải. Nhánh nào vượt định mức thì nhảy,
 * tải dồn sang nhánh còn lại, rồi tính lại. Cầu dao thật chịu quá tải nhẹ một lúc mới nhảy; ở đây cho nhảy ngay để thấy hậu quả.
 */
export function simulate(s: RackState, f: Fault = {}): SimResult {
  const pdu = PDUS[s.pdu];
  const dead: Record<Side, boolean[]> = { A: pdu.banks.map(() => !!f.a), B: pdu.banks.map(() => !!f.b) };
  const pduTripped: Record<Side, boolean> = { A: false, B: false };
  const cascade: string[] = [];
  let powered = new Set<string>();
  let amps: Record<Side, number[]> = { A: [], B: [] };
  let phases: Record<Side, number[]> = { A: [], B: [] };

  for (let round = 0; round < 20; round++) {
    powered = new Set();
    amps = { A: pdu.banks.map(() => 0), B: pdu.banks.map(() => 0) };
    for (const p of s.items) {
      const g = gearOf(p);
      if (g.psu === 0) continue;
      const live = p.pwr.filter((o): o is Outlet => !!o && o.bank < pdu.banks.length && !dead[o.pdu][o.bank]);
      if (live.length < g.psuNeed) continue;
      powered.add(p.uid);
      for (const o of live) amps[o.pdu][o.bank] += g.watts / live.length / VOLT;
    }
    phases = { A: [], B: [] };
    let changed = false;
    for (const side of ['A', 'B'] as const) {
      phases[side] = Array.from({ length: pdu.phases }, (_, ph) => pdu.banks.reduce((n, b, i) => (b.phase === ph ? n + amps[side][i] : n), 0));
      pdu.banks.forEach((b, i) => {
        if (!dead[side][i] && amps[side][i] > b.amp + 1e-9) { dead[side][i] = true; changed = true; cascade.push(`PDU ${side}, nhóm ${i + 1}: ${amps[side][i].toFixed(1)} A vượt ${b.amp} A`); }
      });
      if (!changed && !pduTripped[side] && phases[side].some((x) => x > pdu.inputA + 1e-9)) {
        pduTripped[side] = true; changed = true; dead[side] = dead[side].map(() => true);
        cascade.push(`PDU ${side}: dòng vào ${Math.max(...phases[side]).toFixed(1)} A vượt ${pdu.inputA} A, mất cả PDU`);
      }
      if (changed) break;
    }
    if (!changed) break;
  }

  const online = new Set<string>();
  for (const p of s.items) {
    const g = gearOf(p);
    if (!powered.has(p.uid)) continue;
    if (g.kind === 'leaf' || g.kind === 'oob') { if (p.uid !== f.sw) online.add(p.uid); continue; }
    if (p.net.some((n) => n !== null && n !== f.sw && powered.has(n))) online.add(p.uid);
  }
  const toBank = (side: Side): BankLoad[] => amps[side].map((a, i) => ({ amps: a, tripped: dead[side][i] && !(side === 'A' ? f.a : f.b) }));
  return { powered, online, banks: { A: toBank('A'), B: toBank('B') }, phases, pduTripped, cascade };
}

/* ---------- Đếm ổ cắm, cổng ---------- */
export function outletsUsed(s: RackState, side: Side, bankIdx: number, plug: Plug): number {
  return s.items.reduce((n, p) => (gearOf(p).plug === plug ? n + p.pwr.filter((o) => o?.pdu === side && o.bank === bankIdx).length : n), 0);
}
export const outletCap = (b: Bank, plug: Plug) => (plug === 'C14' ? b.c13 : b.c19);
export const portsUsed = (s: RackState, sw: string) => s.items.reduce((n, p) => n + p.net.filter((x) => x === sw).length + (p.mgmt === sw ? 1 : 0), 0);

/* ---------- Đấu tự động theo chuẩn A/B ---------- */
/** Nguồn lẻ vào A, nguồn chẵn vào B, cùng số nhóm để dễ nhớ; chọn nhóm đang nhẹ tải nhất tính theo lúc mất một nhánh. */
export function autoCable(s: RackState, uid: string): RackState {
  const p = s.items.find((x) => x.uid === uid);
  if (!p) return s;
  const g = gearOf(p);
  const pdu = PDUS[s.pdu];
  let st = patchItem(s, uid, { pwr: p.pwr.map(() => null), labeled: false });
  // Tải dồn nếu chỉ còn một nhánh: mỗi máy chia công suất cho số nguồn nằm trên nhánh đó.
  const worst = (cur: RackState, side: Side) => {
    const load = pdu.banks.map(() => 0);
    for (const x of cur.items) {
      const on = x.pwr.filter((o) => o?.pdu === side);
      for (const o of on) if (o && o.bank < load.length) load[o.bank] += gearOf(x).watts / Math.max(on.length, gearOf(x).psuNeed) / VOLT;
    }
    return load;
  };
  for (let i = 0; i < g.psu; i += 2) {
    const load = worst(st, 'A');
    const loadB = worst(st, 'B');
    const phase = (arr: number[], ph: number) => arr.reduce((n, a, k) => (pdu.banks[k].phase === ph ? n + a : n), 0);
    const order = pdu.banks
      .map((b, k) => ({ k, free: outletsUsed(st, 'A', k, g.plug) < outletCap(b, g.plug) && outletsUsed(st, 'B', k, g.plug) < outletCap(b, g.plug), w: load[k] + loadB[k], ph: phase(load, b.phase) + phase(loadB, b.phase) }))
      .filter((x) => x.free)
      .sort((x, y) => x.ph - y.ph || x.w - y.w || x.k - y.k);
    const k = order[0]?.k;
    if (k === undefined) break;
    const cur = st.items.find((x) => x.uid === uid)!;
    const pwr = cur.pwr.map((o, j): Outlet | null => (j === i ? { pdu: 'A', bank: k } : j === i + 1 ? { pdu: 'B', bank: k } : o));
    st = patchItem(st, uid, { pwr });
  }
  const leafs = st.items.filter((x) => gearOf(x).kind === 'leaf');
  const oob = st.items.find((x) => gearOf(x).kind === 'oob');
  return patchItem(st, uid, {
    net: p.net.map((_, i) => (leafs.length ? leafs[i % leafs.length].uid : null)),
    mgmt: g.mgmt && oob ? oob.uid : null,
  });
}
/** Đấu lại cả rack: máy nặng tải trước để chia đều. */
export function autoCableAll(s: RackState): RackState {
  const bare: RackState = { ...s, items: s.items.map((x) => ({ ...x, pwr: x.pwr.map(() => null), net: x.net.map(() => null), mgmt: null, labeled: false })) };
  return [...bare.items].sort((a, b) => gearOf(b).watts / Math.max(1, gearOf(b).psuNeed) - gearOf(a).watts / Math.max(1, gearOf(a).psuNeed)).reduce((st, p) => autoCable(st, p.uid), bare);
}

/* ---------- Kiểm tra ---------- */
export type Level = 'err' | 'warn' | 'tip';
export type Area = 'Lắp đặt' | 'Khí và nhiệt' | 'Điện' | 'Mạng' | 'Hồ sơ';
export interface Issue { id: string; level: Level; area: Area; title: string; why: string; fix: string; uids: string[] }

export const itemLabel = (s: RackState, uid: string): string => {
  const p = s.items.find((x) => x.uid === uid);
  if (!p) return uid;
  const g = gearOf(p);
  return `${g.name} (${g.u === 1 ? `U${p.u}` : `U${p.u}-U${p.u + g.u - 1}`})`;
};

export function inspect(s: RackState): Issue[] {
  const out: Issue[] = [];
  if (s.items.length === 0) return out;
  const add = (id: string, level: Level, area: Area, title: string, why: string, fix: string, uids: string[] = []) => out.push({ id, level, area, title, why, fix, uids });
  const pdu = PDUS[s.pdu];
  const names = (ids: string[]) => ids.map((u) => itemLabel(s, u)).join(', ');

  /* Lắp đặt */
  if (!s.prep.level) add('level', 'err', 'Lắp đặt', 'Rack chưa được cân bằng', 'Rack nghiêng làm ray khó trượt, cửa lệch và dễ đổ khi kéo máy ra.', 'Hạ chân chỉnh, dùng thước thủy, cho rack đứng bằng chân chứ không bằng bánh xe.');
  if (!s.prep.anchor) add('anchor', 'err', 'Lắp đặt', 'Rack chưa có chân chống lật hoặc chưa bắt cố định', 'Kéo một máy nặng ra hết ray có thể làm cả rack đổ về phía trước.', 'Gắn chân chống lật, hoặc bắt rack xuống sàn, hoặc ghép với rack bên cạnh trước khi lắp máy.');
  if (!s.prep.earth) add('earth', 'err', 'Lắp đặt', 'Rack chưa nối đất', 'Vỏ kim loại không nối đất có thể mang điện khi chạm vỏ, và tĩnh điện không có đường thoát.', 'Nối dây đất của rack vào thanh đất của phòng và đo thông mạch.');
  const kg = totalKg(s);
  if (kg > s.maxKg) add('weight', 'err', 'Lắp đặt', `Quá tải trọng: ${kg} kg trên mức ${s.maxKg} kg`, 'Vượt tải của rack hoặc sàn có thể làm biến dạng khung, lún sàn nâng.', 'Chuyển bớt thiết bị nặng sang rack khác, đối chiếu tải tĩnh của rack và tải sàn.');
  const high = s.items.filter((p) => gearOf(p).kg >= 50 && p.u > 15).map((p) => p.uid);
  if (high.length) add('heavy-high', 'err', 'Lắp đặt', 'Thiết bị rất nặng đặt cao', `${names(high)} nằm quá cao: nâng nguy hiểm và làm rack dễ lật.`, 'Đưa thiết bị nặng nhất xuống các U thấp nhất, lắp từ dưới lên.', high);
  else if (gravityU(s) > 24 && kg > 100) add('gravity', 'warn', 'Lắp đặt', `Trọng tâm cao (khoảng U${Math.round(gravityU(s))})`, 'Trọng tâm nằm trên nửa rack thì rack kém ổn định khi kéo máy ra.', 'Dời máy nặng xuống thấp, để máy nhẹ và switch ở trên.');
  const deep = s.items.filter((p) => gearOf(p).depth > s.depth - REAR_ROOM).map((p) => p.uid);
  if (deep.length) add('depth', 'err', 'Lắp đặt', 'Thiết bị quá sâu so với rack', `${names(deep)} không chừa đủ chỗ phía sau cho phích cắm, cáp và PDU; cửa sau có thể không đóng được.`, 'Dùng rack sâu 1200 mm, hoặc chọn thiết bị ngắn hơn.', deep);

  /* Khí và nhiệt */
  const wrong = s.items.filter((p) => effectiveAir(p) === 'b2f').map((p) => p.uid);
  if (wrong.length) add('air', 'err', 'Khí và nhiệt', 'Hướng gió ngược', `${names(wrong)} hút khí nóng từ phía sau và thổi vào lối lạnh, làm chính nó và máy bên cạnh nóng lên.`, 'Xoay lại thiết bị, hoặc đổi sang loại quạt và nguồn có hướng gió phù hợp.', wrong);
  const gaps = emptyUnits(s);
  if (gaps.length) add('blank', 'warn', 'Khí và nhiệt', `${gaps.length} U trống chưa có tấm che`, 'Khí nóng phía sau chảy vòng qua khe hở về mặt trước, làm nhiệt độ đầu vào tăng.', 'Lắp tấm che (blanking panel) vào mọi U trống.');
  const kw = totalWatts(s) / 1000;
  if (kw > s.coolKw) add('heat', 'err', 'Khí và nhiệt', `Nhiệt ${kw.toFixed(1)} kW vượt khả năng làm mát ${s.coolKw} kW`, 'Gần như toàn bộ điện vào máy biến thành nhiệt. Vượt mức cấp lạnh thì có điểm nóng.', 'Giảm số máy trong rack này, hoặc chọn vị trí có làm mát mạnh hơn.');

  /* Điện */
  const unplug = s.items.filter((p) => p.pwr.some((o) => o === null)).map((p) => p.uid);
  if (unplug.length) add('unplug', 'err', 'Điện', 'Còn nguồn chưa cắm', `${names(unplug)} còn bộ nguồn chưa nối vào PDU, nên không có dự phòng hoặc không chạy.`, 'Cắm đủ mọi bộ nguồn: nửa vào PDU A, nửa vào PDU B.', unplug);
  const same = s.items.filter((p) => gearOf(p).psu >= 2 && p.pwr.every((o) => o !== null) && (['A', 'B'] as const).some((side) => p.pwr.filter((o) => o?.pdu === side).length < gearOf(p).psuNeed)).map((p) => p.uid);
  if (same.length) add('same-pdu', 'err', 'Điện', 'Nguồn dồn về một PDU', `${names(same)}: mất một PDU là tắt máy, dù có nhiều nguồn.`, 'Chia nguồn đều sang cả hai PDU A và B.', same);
  const solo = s.items.filter((p) => gearOf(p).psu === 1);
  if (solo.length) {
    const crit = solo.some((p) => gearOf(p).kind !== 'oob');
    const ids = solo.map((p) => p.uid);
    add('single-psu', crit ? 'warn' : 'tip', 'Điện', 'Thiết bị chỉ có một nguồn', `${names(ids)} sẽ tắt khi nhánh đang cắm mất điện.`, 'Cấp qua bộ chuyển nguồn tự động gắn rack (ATS, STS), hoặc chấp nhận và ghi vào sổ rủi ro.', ids);
  }
  for (const side of ['A', 'B'] as const) pdu.banks.forEach((b, i) => {
    for (const plug of ['C14', 'C20'] as const) {
      const n = outletsUsed(s, side, i, plug);
      if (n > outletCap(b, plug)) add(`outlet-${side}${i}${plug}`, 'err', 'Điện', `PDU ${side}, nhóm ${i + 1}: hết ổ ${plug === 'C14' ? 'C13' : 'C19'}`, `Đang cần ${n} ổ nhưng nhóm chỉ có ${outletCap(b, plug)}.`, 'Chuyển bớt sang nhóm khác. Không dùng ổ chia nối tiếp.');
    }
  });
  const normal = simulate(s);
  if (normal.cascade.length) add('overload', 'err', 'Điện', 'Quá tải ngay khi chạy bình thường', normal.cascade.join('. ') + '.', 'Chia lại tải giữa các nhóm và pha, hoặc dùng PDU lớn hơn.');
  const failA = simulate(s, { a: true });
  const failB = simulate(s, { b: true });
  if (!normal.cascade.length) {
    const cas = [...failA.cascade, ...failB.cascade];
    if (cas.length) add('failover', 'err', 'Điện', 'Mất một nhánh thì nhánh còn lại quá tải', `${cas[0]}. Bình thường mỗi nhánh chỉ gánh một nửa nên đồng hồ trông vẫn an toàn.`, 'Tổng tải của cả rack phải nằm gọn trong MỘT nhánh. Giảm tải, chia lại nhóm, hoặc đổi PDU lớn hơn.');
    else {
      const worst = Math.max(...failA.banks.B.map((x) => x.amps), ...failB.banks.A.map((x) => x.amps));
      const worstPh = Math.max(...failA.phases.B, ...failB.phases.A);
      if (worst > 16 * PLAN + 1e-9) add('plan80', 'warn', 'Điện', `Khi mất một nhánh, có nhóm ổ cắm lên ${worst.toFixed(1)} A (trên 80% của 16 A)`, 'Không nhảy ngay nhưng không còn dư địa cho lúc máy chạy hết công suất hay khởi động lại cùng lúc.', 'Chia lại tải sang nhóm nhẹ hơn.');
      else if (worstPh > pdu.inputA * PLAN + 1e-9) add('plan80', 'warn', 'Điện', `Khi mất một nhánh, có pha lên ${worstPh.toFixed(1)} A (trên 80% của ${pdu.inputA} A)`, 'Tải liên tục thường được giữ dưới 80% định mức mạch.', 'Cân lại pha, giảm tải hoặc dùng PDU lớn hơn.');
    }
  }
  if (pdu.phases === 3) {
    const bal = failA.phases.B;
    const mx = Math.max(...bal), mn = Math.min(...bal);
    if (mx > 5 && mx - mn > 0.35 * mx) add('balance', 'tip', 'Điện', 'Ba pha lệch tải', `Các pha khi chỉ còn nhánh B: ${bal.map((x, i) => `L${i + 1} ${x.toFixed(1)} A`).join(', ')}.`, 'Đổi nhóm ổ cắm của vài máy để ba pha gần bằng nhau.');
  }

  /* Mạng */
  const leafs = s.items.filter((p) => gearOf(p).kind === 'leaf');
  const needNet = s.items.filter((p) => gearOf(p).nic > 0);
  if (needNet.length && leafs.length === 0) add('no-leaf', 'err', 'Mạng', 'Chưa có switch ToR', 'Máy trong rack không có chỗ cắm mạng.', 'Lắp hai switch ToR ở phía trên rack.');
  else {
    const noNet = needNet.filter((p) => p.net.some((n) => n === null)).map((p) => p.uid);
    if (noNet.length) add('no-net', 'err', 'Mạng', 'Còn cổng mạng chưa đấu', `${names(noNet)} chưa đủ đường mạng dữ liệu.`, 'Đấu mỗi cổng sang một switch ToR.', noNet);
    const one = needNet.filter((p) => p.net.length > 1 && p.net.every((n) => n !== null) && new Set(p.net).size === 1).map((p) => p.uid);
    if (one.length) add('same-sw', 'err', 'Mạng', 'Hai cổng cắm cùng một switch', `${names(one)}: switch đó hỏng hoặc nâng cấp là máy mất mạng.`, leafs.length < 2 ? 'Lắp thêm switch ToR thứ hai rồi chia hai cổng ra hai switch.' : 'Chia hai cổng ra hai switch ToR.', one);
  }
  const needMgmt = s.items.filter((p) => gearOf(p).mgmt);
  const hasOob = s.items.some((p) => gearOf(p).kind === 'oob');
  const noMgmt = needMgmt.filter((p) => p.mgmt === null).map((p) => p.uid);
  if (noMgmt.length) add('no-mgmt', 'warn', 'Mạng', hasOob ? 'Còn cổng quản lý chưa đấu' : 'Chưa có mạng quản lý riêng (OOB)', 'Khi hệ điều hành treo, NOC cần cổng BMC để xem màn hình, tắt và bật từ xa. Thiếu nó thì phải cử người xuống phòng.', hasOob ? 'Đấu cổng quản lý vào switch OOB.' : 'Lắp một switch quản lý và đấu cổng BMC vào đó.', noMgmt);
  for (const sw of s.items.filter((p) => gearOf(p).ports > 0)) {
    const n = portsUsed(s, sw.uid);
    if (n > gearOf(sw).ports) add(`ports-${sw.uid}`, 'err', 'Mạng', `${itemLabel(s, sw.uid)} hết cổng`, `Cần ${n} cổng, chỉ có ${gearOf(sw).ports}.`, 'Thêm switch hoặc giảm số máy.', [sw.uid]);
  }
  if (leafs.some((p) => p.rev)) add('leaf-front', 'tip', 'Mạng', 'Cổng switch quay ra mặt trước', 'Cổng của máy chủ ở phía sau, nên cáp phải luồn xuyên rack.', 'Thường để cổng switch quay ra sau và chọn loại thổi khí ra phía cổng.');

  /* Hồ sơ */
  const wired = s.items.filter((p) => !p.labeled && (p.pwr.some(Boolean) || p.net.some(Boolean) || p.mgmt)).map((p) => p.uid);
  if (wired.length) add('label', 'warn', 'Hồ sơ', `${wired.length} thiết bị có cáp chưa dán nhãn`, 'Lúc sự cố, người xử lý rút nhầm dây vì không biết dây nào của máy nào.', 'Dán nhãn hai đầu mỗi cáp và cập nhật DCIM.', wired);
  return out;
}

/* ---------- Nhiệm vụ ---------- */
export interface Need { gear: string[]; n: number; label: string }
export interface Mission { id: string; title: string; brief: string; learn: string; need: Need[]; start: () => RackState }

/** Rack có sẵn lỗi để người học tìm và sửa. */
function faulty(): RackState {
  let s = emptyRack({ pdu: '1p32', coolKw: 8, prep: { level: true, anchor: false, earth: true } });
  s = place(s, 'stor4u', 33);
  s = place(s, 'leafI', 42);
  s = place(s, 'leafE', 41);
  s = place(s, 'oob', 40);
  for (const u of [2, 4, 6, 8]) s = place(s, 'srv2u', u);
  s = autoCableAll(s);
  const servers = s.items.filter((p) => p.gear === 'srv2u');
  const leaf = s.items.find((p) => p.gear === 'leafE')!;
  s = patchItem(s, servers[1].uid, { pwr: [{ pdu: 'A', bank: 0 }, { pdu: 'A', bank: 1 }] });
  s = patchItem(s, servers[2].uid, { net: [leaf.uid, leaf.uid] });
  s = patchItem(s, servers[3].uid, { mgmt: null, rev: true });
  return s;
}

export const MISSIONS: Mission[] = [
  {
    id: 'first', title: 'Rack đầu tiên', brief: 'Rack mới, PDU một pha 32 A, làm mát 5 kW. Lắp 2 switch ToR, 1 switch quản lý và 4 máy chủ 1U.',
    learn: 'Thứ tự lắp, nguồn A/B, hai đường mạng, tấm che.',
    need: [{ gear: ['leafE', 'leafI'], n: 2, label: 'switch ToR' }, { gear: ['oob'], n: 1, label: 'switch quản lý' }, { gear: ['srv1u'], n: 4, label: 'máy chủ 1U' }],
    start: () => emptyRack({ coolKw: 5 }),
  },
  {
    id: 'virt', title: 'Rack ảo hóa', brief: 'Lắp 8 máy chủ 2U, 1 tủ đĩa 4U, 2 switch ToR, 1 switch quản lý. Làm mát 10 kW. PDU đang là loại một pha: có đủ không?',
    learn: 'Tổng tải phải nằm trong một nhánh, chọn PDU, cân pha.',
    need: [{ gear: ['srv2u'], n: 8, label: 'máy chủ 2U' }, { gear: ['stor4u'], n: 1, label: 'tủ đĩa 4U' }, { gear: ['leafE', 'leafI'], n: 2, label: 'switch ToR' }, { gear: ['oob'], n: 1, label: 'switch quản lý' }],
    start: () => emptyRack({ coolKw: 10 }),
  },
  {
    id: 'gpu', title: 'Rack GPU', brief: 'Lắp 2 máy chủ GPU 8U, 1 máy chủ 1U điều khiển, 2 switch ToR, 1 switch quản lý. Làm mát 15 kW.',
    learn: 'Chiều sâu rack, ổ C19, tải trọng, mật độ nhiệt.',
    need: [{ gear: ['gpu8u'], n: 2, label: 'máy chủ GPU 8U' }, { gear: ['srv1u'], n: 1, label: 'máy chủ 1U' }, { gear: ['leafE', 'leafI'], n: 2, label: 'switch ToR' }, { gear: ['oob'], n: 1, label: 'switch quản lý' }],
    start: () => emptyRack({ coolKw: 15 }),
  },
  {
    id: 'repair', title: 'Rack có lỗi', brief: 'Người trước để lại một rack đã đấu sẵn nhưng nhiều lỗi. Tìm và sửa hết, giữ đủ 4 máy chủ 2U và tủ đĩa.',
    learn: 'Nhìn một rack thật và nói được nó sai ở đâu.',
    need: [{ gear: ['srv2u'], n: 4, label: 'máy chủ 2U' }, { gear: ['stor4u'], n: 1, label: 'tủ đĩa 4U' }, { gear: ['leafE', 'leafI'], n: 2, label: 'switch ToR' }, { gear: ['oob'], n: 1, label: 'switch quản lý' }],
    start: faulty,
  },
  {
    id: 'free', title: 'Tự do', brief: 'Không có đề bài. Tự chọn rack, PDU, mức làm mát và lắp theo ý bạn.', learn: 'Thử các cấu hình của riêng bạn.', need: [], start: () => emptyRack(),
  },
];

export const countNeed = (s: RackState, n: Need) => s.items.filter((p) => n.gear.includes(p.gear)).length;
/** Máy cần sống sót: mọi máy trừ thiết bị một nguồn. */
export function survivors(s: RackState, f: Fault): { lost: string[] } {
  const r = simulate(s, f);
  return { lost: s.items.filter((p) => gearOf(p).psu >= 2 && p.uid !== f.sw && !r.online.has(p.uid)).map((p) => p.uid) };
}
export function missionDone(s: RackState, m: Mission): boolean {
  if (s.items.length === 0 || m.need.some((n) => countNeed(s, n) < n.n)) return false;
  if (inspect(s).some((i) => i.level !== 'tip')) return false;
  const faults: Fault[] = [{ a: true }, { b: true }, ...s.items.filter((p) => gearOf(p).kind === 'leaf').map((p) => ({ sw: p.uid }))];
  return faults.every((f) => survivors(s, f).lost.length === 0);
}
