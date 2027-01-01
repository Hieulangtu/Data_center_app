// Logic thuần của xưởng "Xây data center": mặt bằng phòng máy, chuỗi điện, lạnh, mạng, an toàn và các phép thử sự cố.
// Mô hình giáo dục đơn giản. Hệ số và công suất là số MINH HỌA để so sánh phương án, không dùng để thiết kế thật.

/* ---------- Hằng số ---------- */
/** Một ô sàn nâng 600 x 600 mm */
export const TILE_M = 0.6;
export const COLS = 20;
export const ROWS = 16;
/** Cửa ở góc dưới bên trái: hai ô rộng 1,2 m */
export const DOOR = { c: 0, r: ROWS - 1, w: 2 };
/** Tổn hao UPS và phân phối so với tải IT */
const UPS_LOSS = 0.06;
/** Chiếu sáng, văn phòng, phụ trợ so với tải IT */
const MISC = 0.04;
/** Dự phòng máy phát: nạp lại ắc quy, khởi động động cơ */
const GEN_MARGIN = 1.1;
/** Một tủ phân phối hàng (RPP) cấp tối đa bấy nhiêu rack cho một nhánh */
export const RACKS_PER_RPP = 24;

export type Kind = 'rack' | 'crah' | 'rpp';
/** Rack: 'n' mặt trước quay lên, 's' mặt trước quay xuống. Thiết bị khác: 'n' nằm ngang, 's' nằm dọc. */
export type Face = 'n' | 's';
export interface Item { uid: number; kind: Kind; c: number; r: number; face: Face }
export type Containment = 'none' | 'cold' | 'hot';

export interface DcState {
  rackKw: number;
  items: Item[];
  seq: number;
  contain: Containment;
  power: { utility: number; gens: number; genKw: number; fuelH: number; paths: 1 | 2; mods: number; modKw: number; batteryMin: number };
  cool: { chillers: number; chillerKw: number; pumps: number; loops: 1 | 2; crahKw: number; buffer: boolean };
  net: { carriers: number; entries: number; spines: number; dualTor: boolean };
  safe: { vesda: boolean; gas: boolean; leak: boolean; access: boolean; cctv: boolean; bms: boolean; compart: boolean };
}

export const emptyDc = (over: Partial<DcState> = {}): DcState => ({
  rackKw: 4, items: [], seq: 1, contain: 'none',
  power: { utility: 1, gens: 1, genKw: 100, fuelH: 12, paths: 1, mods: 1, modKw: 50, batteryMin: 5 },
  cool: { chillers: 1, chillerKw: 80, pumps: 1, loops: 1, crahKw: 40, buffer: false },
  net: { carriers: 1, entries: 1, spines: 1, dualTor: false },
  safe: { vesda: false, gas: false, leak: false, access: false, cctv: false, bms: false, compart: false },
  ...over,
});

/* ---------- Mặt bằng ---------- */
export function sizeOf(kind: Kind, face: Face): { w: number; h: number } {
  if (kind === 'rack') return { w: 1, h: 2 };
  const [long, short] = kind === 'crah' ? [3, 2] : [2, 1];
  return face === 'n' ? { w: long, h: short } : { w: short, h: long };
}
export function cellsOf(it: Pick<Item, 'kind' | 'c' | 'r' | 'face'>): [number, number][] {
  const { w, h } = sizeOf(it.kind, it.face);
  const out: [number, number][] = [];
  for (let c = it.c; c < it.c + w; c++) for (let r = it.r; r < it.r + h; r++) out.push([c, r]);
  return out;
}
const key = (c: number, r: number) => r * COLS + c;
const inRoom = (c: number, r: number) => c >= 0 && r >= 0 && c < COLS && r < ROWS;
/** Ô ngay trong cửa phải để trống 1,2 x 1,2 m */
export const isDoorZone = (c: number, r: number) => c < DOOR.w && r >= ROWS - 2;

export function occupancy(s: DcState): Map<number, Item> {
  const m = new Map<number, Item>();
  for (const it of s.items) for (const [c, r] of cellsOf(it)) m.set(key(c, r), it);
  return m;
}
export function canPut(s: DcState, kind: Kind, c: number, r: number, face: Face): boolean {
  const occ = occupancy(s);
  return cellsOf({ kind, c, r, face }).every(([x, y]) => inRoom(x, y) && !occ.has(key(x, y)) && !isDoorZone(x, y));
}
export const put = (s: DcState, kind: Kind, c: number, r: number, face: Face): DcState =>
  canPut(s, kind, c, r, face) ? { ...s, items: [...s.items, { uid: s.seq, kind, c, r, face }], seq: s.seq + 1 } : s;
export const removeAt = (s: DcState, c: number, r: number): DcState => {
  const it = occupancy(s).get(key(c, r));
  return it ? { ...s, items: s.items.filter((x) => x.uid !== it.uid) } : s;
};
export const racksOf = (s: DcState) => s.items.filter((i) => i.kind === 'rack');
const countOf = (s: DcState, k: Kind) => s.items.filter((i) => i.kind === k).length;

/** Khoảng trống (số ô) và vật gặp đầu tiên khi nhìn từ mặt trước hoặc mặt sau rack. */
export function look(s: DcState, rack: Item, side: 'front' | 'rear'): { gap: number; hit: Item | null } {
  const occ = occupancy(s);
  const up = (rack.face === 'n') === (side === 'front');
  let r = up ? rack.r - 1 : rack.r + 2;
  let gap = 0;
  while (inRoom(rack.c, r)) {
    const hit = occ.get(key(rack.c, r));
    if (hit) return { gap, hit };
    gap++;
    r += up ? -1 : 1;
  }
  return { gap, hit: null };
}

/** Vùng đi được bằng khối vuông n x n ô, loang từ cửa. Trả về tập ô đã được khối phủ qua. */
export function reachable(s: DcState, n: 1 | 2): Set<number> {
  const occ = occupancy(s);
  const fits = (c: number, r: number) => { for (let x = 0; x < n; x++) for (let y = 0; y < n; y++) if (!inRoom(c + x, r + y) || occ.has(key(c + x, r + y))) return false; return true; };
  const start: [number, number] = [DOOR.c, ROWS - n];
  const seen = new Set<number>();
  const covered = new Set<number>();
  if (!fits(...start)) return covered;
  const q: [number, number][] = [start];
  seen.add(key(...start));
  while (q.length) {
    const [c, r] = q.pop()!;
    for (let x = 0; x < n; x++) for (let y = 0; y < n; y++) covered.add(key(c + x, r + y));
    for (const [dc, dr] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const a = c + dc, b = r + dr;
      if (inRoom(a, b) && !seen.has(key(a, b)) && fits(a, b)) { seen.add(key(a, b)); q.push([a, b]); }
    }
  }
  return covered;
}

/** Rack đang hút khí nóng của rack trước mặt: trước mặt mình là lưng của rack khác. */
export const inhalesHot = (s: DcState): Item[] => racksOf(s).filter((k) => {
  const f = look(s, k, 'front');
  return f.hit?.kind === 'rack' && f.hit.face === k.face;
});

/* ---------- Tính toán ---------- */
export interface Calc {
  racks: number; itKw: number; mixed: boolean;
  /** Công suất CRAH cần, đã cộng phần khí đi tắt */
  crahNeed: number; crahs: number; crahHave: number;
  chillNeed: number; chillHave: number;
  coolKw: number; totalKw: number; pue: number;
  upsPerPath: number; upsNeed: number; genNeed: number; genHave: number;
  cost: number;
}
export function calc(s: DcState): Calc {
  const racks = racksOf(s).length;
  const itKw = racks * s.rackKw;
  const mixed = inhalesHot(s).length > 0;
  const bypass = mixed ? 1.6 : s.contain === 'none' ? 1.3 : s.contain === 'cold' ? 1.1 : 1.05;
  const coolFactor = mixed ? 0.55 : s.contain === 'none' ? 0.42 : s.contain === 'cold' ? 0.32 : 0.3;
  const crahs = countOf(s, 'crah');
  const coolKw = itKw * coolFactor;
  const totalKw = itKw * (1 + UPS_LOSS + MISC) + coolKw;
  const p = s.power, k = s.cool, n = s.net;
  const cost = racks * 1 + crahs * 4 + countOf(s, 'rpp') * 2 + (s.contain === 'none' ? 0 : 3)
    + p.utility * 6 + (p.gens * p.genKw) / 25 + p.fuelH / 12 + (p.paths * p.mods * p.modKw) / 12 + (p.paths * p.mods * p.modKw * p.batteryMin) / 400
    + (k.chillers * k.chillerKw) / 20 + k.pumps * 1.5 + (k.loops - 1) * 6 + (k.buffer ? 5 : 0)
    + n.carriers * 2 + (n.entries - 1) * 4 + n.spines * 4 + (n.dualTor ? racks * 0.4 : 0)
    + Object.values(s.safe).filter(Boolean).length * 2 + (s.safe.compart ? 8 : 0);
  return {
    racks, itKw, mixed, crahs,
    crahNeed: itKw * bypass, crahHave: crahs * k.crahKw,
    chillNeed: itKw * (1 + UPS_LOSS), chillHave: Math.min(k.chillers, k.pumps) * k.chillerKw,
    coolKw, totalKw, pue: itKw > 0 ? totalKw / itKw : 0,
    upsPerPath: p.mods * p.modKw, upsNeed: itKw, genNeed: totalKw * GEN_MARGIN, genHave: p.gens * p.genKw,
    cost: Math.round(cost),
  };
}

/* ---------- Kiểm tra mặt bằng ---------- */
export type Level = 'err' | 'warn' | 'tip';
export interface Issue { id: string; level: Level; title: string; why: string; fix: string; uids: number[] }

export function inspectFloor(s: DcState): Issue[] {
  const out: Issue[] = [];
  const racks = racksOf(s);
  if (racks.length === 0) return out;
  const add = (id: string, level: Level, title: string, why: string, fix: string, items: Item[] = []) => out.push({ id, level, title, why, fix, uids: items.map((i) => i.uid) });

  const hot = inhalesHot(s);
  if (hot.length) add('mixed', 'err', `${hot.length} rack hút khí nóng của dãy trước`, 'Các dãy quay cùng một chiều, nên khí nóng thổi ra của dãy này là khí vào của dãy kia.', 'Xếp mặt trước đối mặt trước (lối lạnh), lưng đối lưng (lối nóng).', hot);
  const f0 = racks.filter((k) => look(s, k, 'front').gap < 2);
  if (f0.length) add('front', 'err', `${f0.length} rack thiếu chỗ phía trước`, 'Cần khoảng 1,2 m (hai ô) để kéo máy chủ dài ra khỏi ray.', 'Chừa ít nhất hai ô trống trước mặt rack.', f0);
  const r0 = racks.filter((k) => look(s, k, 'rear').gap < 1);
  if (r0.length) add('rear0', 'err', `${r0.length} rack áp sát lưng`, 'Không mở được cửa sau, không thay được nguồn hay cáp.', 'Chừa tối thiểu một ô (0,6 m), tốt nhất hai ô phía sau.', r0);
  const r1 = racks.filter((k) => look(s, k, 'rear').gap === 1);
  if (r1.length) add('rear1', 'warn', `${r1.length} rack chỉ có 0,6 m phía sau`, '0,6 m là mức tối thiểu hay được nêu; khoảng 1 m thì làm việc thoải mái và an toàn hơn.', 'Nới lối nóng thành hai ô.', r1);

  const wide = reachable(s, 2);
  const walk = reachable(s, 1);
  const frontCell = (k: Item) => key(k.c, k.face === 'n' ? k.r - 1 : k.r + 2);
  const rearCell = (k: Item) => key(k.c, k.face === 'n' ? k.r + 2 : k.r - 1);
  const noHaul = racks.filter((k) => !f0.includes(k) && !wide.has(frontCell(k)));
  if (noHaul.length) add('haul', 'err', `${noHaul.length} rack không có đường đưa thiết bị tới`, 'Từ cửa đến mặt trước rack không có lối rộng 1,2 m liền mạch, xe nâng và rack mới không vào được.', 'Mở lối đi rộng hai ô từ cửa tới đầu dãy.', noHaul);
  const noWalk = racks.filter((k) => !r0.includes(k) && !walk.has(rearCell(k)));
  if (noWalk.length) add('walk', 'err', `${noWalk.length} rack không có lối vào phía sau`, 'Người không đi được tới mặt sau để đấu cáp và thoát hiểm.', 'Để hở đầu dãy, không bịt kín lối nóng.', noWalk);

  const crahs = s.items.filter((i) => i.kind === 'crah');
  if (crahs.length === 0) add('no-crah', 'err', 'Chưa có máy lạnh phòng (CRAH)', 'Không có thiết bị đưa khí lạnh vào phòng.', 'Đặt CRAH sát tường, hướng theo trục các lối nóng.');
  else {
    const occ = occupancy(s);
    const blocked = crahs.filter((k) => { const { w, h } = sizeOf(k.kind, k.face); for (let c = k.c - 1; c <= k.c + w; c++) for (let r = k.r - 1; r <= k.r + h; r++) if (inRoom(c, r) && !occ.has(key(c, r)) && walk.has(key(c, r))) return false; return true; });
    if (blocked.length) add('crah-access', 'err', 'CRAH không có lối vào bảo trì', 'Thay lọc, quạt, van đều cần chỗ đứng trước máy.', 'Chừa lối đi cạnh CRAH.', blocked);
  }
  const rpp = countOf(s, 'rpp');
  const needRpp = Math.ceil(racks.length / RACKS_PER_RPP) * s.power.paths;
  if (rpp < needRpp) add('rpp', 'err', `Cần ${needRpp} tủ phân phối hàng (RPP), đang có ${rpp}`, s.power.paths === 2 ? 'Hai đường A và B phải đi qua hai tủ phân phối khác nhau.' : 'Rack cần tủ phân phối để lấy điện.', 'Đặt thêm RPP ở đầu dãy.');
  if (s.contain === 'none' && s.rackKw >= 8) add('contain', 'warn', `Mật độ ${s.rackKw} kW mỗi rack mà chưa che kín lối`, 'Khí nóng và lạnh trộn nhau, dễ có điểm nóng ở đỉnh rack và đầu dãy.', 'Che kín lối lạnh hoặc lối nóng.');
  if (!s.safe.vesda || !s.safe.gas) add('fire', 'warn', 'Chưa đủ phát hiện sớm và chữa cháy', 'Phòng máy cần phát hiện khói sớm và hệ chữa cháy không làm hỏng thiết bị.', 'Bật hút khói sớm và chữa cháy khí sạch.');
  if (!s.safe.access || !s.safe.cctv) add('sec', 'warn', 'Chưa đủ kiểm soát ra vào và camera', 'Không biết ai đã vào thì không điều tra được sự cố vật lý.', 'Bật kiểm soát ra vào và camera.');
  if (!s.safe.leak) add('leak', 'warn', 'Chưa có cảm biến rò nước', 'Có CRAH dùng nước lạnh trong phòng thì phải biết ngay khi rò.', 'Bật dây cảm biến rò quanh CRAH.');
  if (!s.safe.bms) add('bms', 'warn', 'Chưa có giám sát BMS và DCIM', 'NOC sẽ không thấy gì ngoài điện thoại của khách.', 'Bật giám sát tập trung.');
  return out;
}

/* ---------- Thử sự cố ---------- */
export type Part = 'utility' | 'gen' | 'ups' | 'rpp' | 'chiller' | 'pump' | 'pipe' | 'crah' | 'carrier' | 'spine' | 'tor';
export interface TestDef { id: string; name: string; group: 'Điện' | 'Lạnh' | 'Mạng'; kind: 'Sự cố' | 'Bảo trì'; hits: Part }
export interface TestResult extends TestDef { pass: boolean; text: string }

const kw = (n: number) => `${Math.round(n)} kW`;

export const TESTS: TestDef[] = [
  { id: 'base', name: 'Chạy bình thường', group: 'Điện', kind: 'Sự cố', hits: 'ups' },
  { id: 'grid', name: 'Mất điện lưới', group: 'Điện', kind: 'Sự cố', hits: 'utility' },
  { id: 'long', name: 'Mất lưới kéo dài 24 giờ', group: 'Điện', kind: 'Sự cố', hits: 'utility' },
  { id: 'gen', name: 'Mất lưới và một máy phát không nổ', group: 'Điện', kind: 'Sự cố', hits: 'gen' },
  { id: 'mod', name: 'Hỏng một mô-đun UPS', group: 'Điện', kind: 'Sự cố', hits: 'ups' },
  { id: 'path', name: 'Cắt cả một đường điện để bảo trì', group: 'Điện', kind: 'Bảo trì', hits: 'rpp' },
  { id: 'chiller', name: 'Hỏng một chiller', group: 'Lạnh', kind: 'Sự cố', hits: 'chiller' },
  { id: 'pump', name: 'Hỏng một bơm nước lạnh', group: 'Lạnh', kind: 'Sự cố', hits: 'pump' },
  { id: 'pipe', name: 'Xả một tuyến ống để thay van', group: 'Lạnh', kind: 'Bảo trì', hits: 'pipe' },
  { id: 'crah', name: 'Hỏng một CRAH', group: 'Lạnh', kind: 'Sự cố', hits: 'crah' },
  { id: 'carrier', name: 'Đứt cáp một nhà mạng ngoài đường', group: 'Mạng', kind: 'Sự cố', hits: 'carrier' },
  { id: 'spine', name: 'Hỏng một switch spine', group: 'Mạng', kind: 'Sự cố', hits: 'spine' },
  { id: 'tor', name: 'Nâng cấp một switch ToR', group: 'Mạng', kind: 'Bảo trì', hits: 'tor' },
];

export function runTest(s: DcState, t: TestDef): TestResult {
  const k = calc(s);
  const p = s.power, c = s.cool, n = s.net;
  const r = (pass: boolean, text: string): TestResult => ({ ...t, pass, text });
  if (k.racks === 0) return r(false, 'Chưa có rack nào để thử.');
  const upsAll = k.upsPerPath * p.paths;
  const gen = (count: number) => count * p.genKw;
  switch (t.id) {
    case 'base': {
      if (upsAll < k.itKw) return r(false, `UPS chỉ cấp được ${kw(upsAll)}, tải IT là ${kw(k.itKw)}.`);
      if (k.chillHave < k.chillNeed) return r(false, `Chiller và bơm chỉ tải được ${kw(k.chillHave)} nhiệt, cần ${kw(k.chillNeed)}.`);
      if (k.crahHave < k.crahNeed) return r(false, `CRAH chỉ đưa vào phòng ${kw(k.crahHave)} lạnh, cần ${kw(k.crahNeed)} vì có khí đi tắt.`);
      return r(true, `Đủ điện và lạnh cho ${kw(k.itKw)} tải IT.`);
    }
    case 'grid': {
      if (p.batteryMin <= 0) return r(false, 'Không có ắc quy: máy tắt ngay trong lúc máy phát khởi động.');
      if (p.gens === 0) return r(false, `Không có máy phát: ắc quy hết sau khoảng ${p.batteryMin} phút rồi tắt toàn bộ.`);
      if (gen(p.gens) < k.genNeed) return r(false, `Máy phát ${kw(gen(p.gens))} không đủ cho toàn cơ sở, cần khoảng ${kw(k.genNeed)} gồm cả lạnh và nạp ắc quy.`);
      return r(true, `Ắc quy giữ tải khi máy phát khởi động, rồi ${p.gens} máy phát gánh toàn cơ sở.`);
    }
    case 'long': {
      if (p.gens === 0 || gen(p.gens) < k.genNeed) return r(false, 'Máy phát chưa đủ gánh tải nên chưa bàn tới dầu.');
      return p.fuelH >= 24 ? r(true, `Dầu dự trữ cho ${p.fuelH} giờ, còn thời gian gọi xe bồn.`) : r(false, `Dầu chỉ đủ ${p.fuelH} giờ. Cần thêm bồn hoặc hợp đồng giao dầu khẩn.`);
    }
    case 'gen': return gen(p.gens - 1) >= k.genNeed ? r(true, `Còn ${p.gens - 1} máy phát, vẫn đủ ${kw(k.genNeed)}.`) : r(false, `Còn ${kw(gen(Math.max(0, p.gens - 1)))} trong khi cần ${kw(k.genNeed)}. Cần máy phát N+1.`);
    case 'mod': {
      const lame = (p.mods - 1) * p.modKw;
      const ok = p.paths === 2 ? k.upsPerPath >= k.itKw || (lame >= k.itKw / 2 && k.upsPerPath >= k.itKw / 2) : lame >= k.itKw;
      return ok ? r(true, p.paths === 2 ? 'Phần còn lại của hai đường vẫn đủ gánh tải.' : `Còn ${kw(lame)}, vẫn đủ tải.`) : r(false, `Đường bị hỏng chỉ còn ${kw(lame)}. Cần thêm mô-đun (N+1).`);
    }
    case 'path': {
      if (p.paths === 1) return r(false, 'Chỉ có một đường điện: muốn bảo trì phải tắt máy của khách.');
      return k.upsPerPath >= k.itKw ? r(true, `Đường còn lại ${kw(k.upsPerPath)} gánh trọn ${kw(k.itKw)}.`) : r(false, `Đường còn lại chỉ ${kw(k.upsPerPath)}, tải là ${kw(k.itKw)}. Mỗi đường phải đủ gánh toàn bộ.`);
    }
    case 'chiller': {
      const left = Math.min(c.chillers - 1, c.pumps) * c.chillerKw;
      return left >= k.chillNeed ? r(true, `Còn ${kw(left)}, đủ tải nhiệt.`) : r(false, `Còn ${kw(Math.max(0, left))}, cần ${kw(k.chillNeed)}. Phòng sẽ nóng dần trong vài phút.`);
    }
    case 'pump': {
      const left = Math.min(c.chillers, c.pumps - 1) * c.chillerKw;
      return left >= k.chillNeed ? r(true, 'Bơm dự phòng vào thay, lưu lượng vẫn đủ.') : r(false, 'Không đủ bơm: chiller còn tốt nhưng nước không chạy.');
    }
    case 'pipe': return c.loops === 2 ? r(true, 'Nước đi theo tuyến còn lại, chiller và CRAH vẫn nối nhau.') : r(false, 'Chỉ có một tuyến ống: thay một van cũng phải dừng cả hệ lạnh.');
    case 'crah': {
      const left = (k.crahs - 1) * c.crahKw;
      return left >= k.crahNeed ? r(true, `Còn ${k.crahs - 1} CRAH cấp ${kw(left)}, đủ.`) : r(false, `Còn ${kw(Math.max(0, left))}, cần ${kw(k.crahNeed)}. Cần thêm một CRAH dự phòng.`);
    }
    case 'carrier': {
      if (n.carriers < 2) return r(false, 'Chỉ có một nhà mạng: đứt cáp là mất Internet.');
      return n.entries >= 2 ? r(true, 'Nhà mạng thứ hai đi lối vào khác nên vẫn còn đường.') : r(false, 'Hai nhà mạng nhưng chung một lối vào tòa nhà: một nhát máy xúc cắt cả hai.');
    }
    case 'spine': return n.spines >= 2 ? r(true, 'Lưu lượng chia sang spine còn lại.') : r(false, 'Chỉ có một spine: các rack không nói chuyện được với nhau.');
    default: return n.dualTor ? r(true, 'Mỗi máy nối hai switch ToR nên không mất mạng.') : r(false, 'Mỗi rack một switch ToR: nâng cấp là cả rack mất mạng.');
  }
}
export const runAll = (s: DcState): TestResult[] => TESTS.map((t) => runTest(s, t));

/* ---------- Mức đạt được ---------- */
export const LEVELS = ['Chưa chạy được', 'Chạy được, không dự phòng', 'Có dự phòng thành phần (N+1)', 'Bảo trì được mà không ngừng', 'Gần mức chịu lỗi'] as const;
/** Mức 0-4. Chỉ là thước đo trong trò luyện này, KHÔNG phải chứng nhận Tier của Uptime Institute. */
export function gradeDc(s: DcState): { level: number; next: string[] } {
  const res = Object.fromEntries(runAll(s).map((t) => [t.id, t.pass]));
  const floor = inspectFloor(s).filter((i) => i.level === 'err');
  const lack = (ids: string[]) => ids.filter((i) => !res[i]).map((i) => TESTS.find((t) => t.id === i)!.name);
  const n0 = [...lack(['base', 'grid']), ...floor.map((i) => i.title)];
  if (n0.length) return { level: 0, next: n0 };
  const n1 = lack(['gen', 'mod', 'chiller', 'pump', 'crah']);
  if (n1.length) return { level: 1, next: n1 };
  const n2 = lack(['long', 'path', 'pipe', 'carrier', 'spine', 'tor']);
  if (n2.length) return { level: 2, next: n2 };
  const n3 = [!s.safe.compart && 'Ngăn cách vật lý hai đường điện và lạnh', !s.cool.buffer && 'Làm mát liên tục (bể nước lạnh đệm)', s.power.mods < 2 && 'Mỗi đường UPS có từ hai mô-đun', s.contain === 'none' && 'Che kín lối'].filter((x): x is string => !!x);
  return n3.length ? { level: 3, next: n3 } : { level: 4, next: [] };
}

/* ---------- Đề bài và mặt bằng mẫu ---------- */
/** Hai dãy đối mặt nhau mỗi cụm: lối lạnh ở giữa, lối nóng hai bên, CRAH dọc tường phải. */
export function sampleFloor(s: DcState, racks: number, crahs: number): DcState {
  let st: DcState = { ...s, items: [], seq: 1 };
  const perRow = Math.min(12, Math.max(1, Math.ceil(racks / (racks > 12 ? 2 : racks > 6 ? 2 : 1))));
  const rows: [number, Face][] = [[2, 's'], [6, 'n'], [10, 's']];
  let left = racks;
  for (const [r, face] of rows) for (let c = 2; c < 2 + perRow && left > 0; c++, left--) st = put(st, 'rack', c, r, face);
  for (let i = 0; i < crahs; i++) st = i < 5 ? put(st, 'crah', COLS - 2, i * 3, 's') : put(st, 'crah', 3 + (i - 5) * 3, ROWS - 2, 'n');
  const need = Math.ceil(racks / RACKS_PER_RPP) * s.power.paths;
  for (let i = 0; i < need; i++) st = put(st, 'rpp', 2 + perRow, i % 2 === 0 ? 2 : 6, 's');
  return st;
}

export interface DcMission { id: string; title: string; brief: string; racks: number; rackKw: number; level: number; maxCost?: number; maxPue?: number }
export const DC_MISSIONS: DcMission[] = [
  { id: 'small', title: 'Phòng máy doanh nghiệp', brief: '10 rack, 4 kW mỗi rack. Hỏng một thiết bị bất kỳ thì vẫn chạy (N+1).', racks: 10, rackKw: 4, level: 2 },
  { id: 'colo', title: 'Phòng cho thuê chỗ', brief: '24 rack, 8 kW mỗi rack. Bảo trì được mọi thứ mà khách không phải tắt máy.', racks: 24, rackKw: 8, level: 3 },
  { id: 'lean', title: 'Cùng yêu cầu, ngân sách siết', brief: 'Như đề trên, nhưng chi phí tối đa 230 điểm và PUE tối đa 1,45. Cắt chỗ nào mà không mất mức dự phòng?', racks: 24, rackKw: 8, level: 3, maxCost: 230, maxPue: 1.45 },
  { id: 'free', title: 'Tự do', brief: 'Tự đặt quy mô và mức dự phòng theo ý bạn.', racks: 0, rackKw: 0, level: 0 },
];
export function dcDone(s: DcState, m: DcMission): boolean {
  if (m.racks === 0) return false;
  const k = calc(s);
  return k.racks >= m.racks && s.rackKw >= m.rackKw && gradeDc(s).level >= m.level && (!m.maxCost || k.cost <= m.maxCost) && (!m.maxPue || k.pue <= m.maxPue);
}
