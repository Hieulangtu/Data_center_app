// Chạy: npm run content:check
// Kiểm tra tính toàn vẹn của nội dung. Thoát với mã 1 nếu có lỗi.
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { PROCEDURES } from '../src/content/procedures.ts';
import { EQUIPMENT, EQUIP_BY_ID, SCENES, SCENE_BY_ROOM } from '../src/content/index.ts';
import { PROC_ITEM_LINKS } from '../src/content/procLinks.ts';
import { PROC_BY_ID } from '../src/content/procedures.ts';
import { SPECS } from '../src/diagrams/specs.ts';
import { DEVICES, ROOMS, DEVICE_BY_ID, ROOM_BY_ID, LESSONS, LESSON_BY_ID, MODULES, QUESTIONS, PHOTOS, FIGURES } from '../src/content/index.ts';
import { PATHS } from '../src/content/paths.ts';

const SIM_IDS = ['power-chain', 'dual-feed', 'gen-sequence', 'ups-modes', 'refrig-cycle', 'chilled-loop', 'aisle', 'spine-leaf', 'chiller-run', 'chiller-staging', 'elv-flow', 'sensor-quality', 'cctv-planner', 'cx-ladder', 'warranty-who', 'gas-room', 'preaction-valve', 'home-switch', 'home-meter', 'home-motor', 'home-fault', 'dns-detective', 'prompt-lab'];
const WIDGET_IDS = ['availability', 'pue', 'redundancy', 'units', 'power3', 'battery', 'airflow', 'chwflow', 'cop', 'voltdrop', 'scc', 'pfc', 'subnet', 'oversub', 'priority', 'risk', 'raid', 'tco', 'glossary', 'pmplan', 'rackplan', 'cpm', 'shiftstaff', 'ssvc', 'sim3', 'reportclock', 'evidencecalc', 'houseload'];

const errors: string[] = [];
const err = (m: string) => errors.push(m);

const dup = (ids: string[], kind: string) => {
  const seen = new Set<string>();
  for (const id of ids) {
    if (seen.has(id)) err(`${kind} trùng id: ${id}`);
    seen.add(id);
  }
};
dup(DEVICES.map((d) => d.id), 'Thiết bị');
dup(ROOMS.map((r) => r.id), 'Phòng');

for (const d of DEVICES) {
  const at = `Thiết bị ${d.id}`;
  if (!ROOM_BY_ID[d.roomId]) err(`${at}: roomId không tồn tại (${d.roomId})`);
  else if (!ROOM_BY_ID[d.roomId].deviceIds.includes(d.id)) err(`${at}: phòng ${d.roomId} không liệt kê thiết bị này`);
  if (!d.answer30s) err(`${at}: thiếu answer30s`);
  const words = d.answer30s.trim().split(/\s+/).length;
  if (words < 50 || words > 110) err(`${at}: answer30s dài ${words} từ (mục tiêu 60-90)`);
  if (d.failureModes.length === 0) err(`${at}: thiếu failureModes`);
  if (d.parts.length === 0) err(`${at}: thiếu parts`);
  if (d.sources.length === 0) err(`${at}: thiếu sources`);
  const partIds = d.parts.map((p) => p.id);
  dup(partIds, `${at} part`);
  for (const l of [...d.upstream, ...d.downstream]) {
    if (l.deviceId && !DEVICE_BY_ID[l.deviceId]) err(`${at}: liên kết tới thiết bị không tồn tại (${l.deviceId})`);
  }
}

for (const r of ROOMS) {
  for (const id of r.deviceIds) {
    if (!DEVICE_BY_ID[id]) err(`Phòng ${r.id}: deviceIds trỏ tới thiết bị không tồn tại (${id})`);
  }
}

// ----- Thiết bị nhỏ, cảnh phòng, sơ đồ khai báo -----
dup(EQUIPMENT.map((e) => e.id), 'Thiết bị nhỏ');
for (const e of EQUIPMENT) {
  const at = 'Thiết bị nhỏ ' + e.id;
  if (DEVICE_BY_ID[e.id]) err(at + ': trùng id với thẻ thiết bị đầy đủ');
  for (const f of ['is', 'does', 'where', 'fail', 'noc'] as const) {
    const w = e[f].trim().split(/\s+/).length;
    if (w < 8) err(at + ': trường ' + f + ' quá ngắn (' + w + ' từ)');
  }
  if (e.short.length > 24) err(at + ': tên ngắn quá dài (' + e.short.length + ' ký tự)');
  for (const lid of e.lessons ?? []) if (!LESSON_BY_ID[lid]) err(at + ': bài không tồn tại (' + lid + ')');
}
const placed = new Map<string, string>();
for (const r of ROOMS) {
  const sc = SCENE_BY_ROOM[r.id];
  if (!sc) { err('Phòng ' + r.id + ': chưa có cảnh trong scenes.ts'); continue; }
  const at = 'Cảnh ' + r.id;
  const occ = new Set<string>();
  const ids = new Set<string>();
  for (const it of sc.items) {
    if (!DEVICE_BY_ID[it.id] && !EQUIP_BY_ID[it.id]) err(at + ': id không tồn tại (' + it.id + ')');
    if (ids.has(it.id)) err(at + ': trùng id ' + it.id);
    ids.add(it.id);
    if (placed.has(it.id)) err(at + ': ' + it.id + ' cũng nằm trong phòng ' + placed.get(it.id));
    placed.set(it.id, r.id);
    const cs = it.cs ?? 1, rs = it.rs ?? 1;
    if (it.c < 0 || it.r < 0 || it.c + cs > sc.cols || it.r + rs > sc.rows) err(at + ': ' + it.id + ' vượt khung ' + sc.cols + 'x' + sc.rows);
    for (let c = it.c; c < it.c + cs; c++) for (let rr = it.r; rr < it.r + rs; rr++) {
      const k = c + ',' + rr;
      if (occ.has(k)) err(at + ': ' + it.id + ' đè lên ô ' + k);
      occ.add(k);
    }
  }
  for (const l of sc.links) {
    if (!ids.has(l.a) || !ids.has(l.b)) err(at + ': đường nối tới id không có trong phòng (' + l.a + ' - ' + l.b + ')');
  }
  for (const did of r.deviceIds) if (!ids.has(did)) err(at + ': thẻ ' + did + ' không có trong cảnh');
  for (const id of ids) {
    const d = DEVICE_BY_ID[id];
    if (d && d.roomId !== r.id) err(at + ': thiết bị ' + id + ' thuộc phòng ' + d.roomId);
  }
}
for (const e of EQUIPMENT) if (!placed.has(e.id)) err('Thiết bị nhỏ ' + e.id + ': không nằm trong cảnh phòng nào');
for (const sc of SCENES) if (!ROOM_BY_ID[sc.roomId]) err('Cảnh ' + sc.roomId + ': phòng không tồn tại');
for (const [pid, items] of Object.entries(PROC_ITEM_LINKS)) {
  if (!PROC_BY_ID[pid]) err('procLinks: quy trình không tồn tại (' + pid + ')');
  for (const it of items) if (!DEVICE_BY_ID[it] && !EQUIP_BY_ID[it]) err('procLinks ' + pid + ': thiết bị không tồn tại (' + it + ')');
}
for (const [did, spec] of Object.entries(SPECS)) {
  const d = DEVICE_BY_ID[did];
  if (!d) { err('Sơ đồ ' + did + ': không có thẻ thiết bị'); continue; }
  const partIds = new Set(d.parts.map((x) => x.id));
  for (const b of spec.boxes) if (!partIds.has(b.id)) err('Sơ đồ ' + did + ': hộp ' + b.id + ' không là bộ phận của thẻ');
  for (const pid of partIds) if (!spec.boxes.some((b) => b.id === pid)) err('Sơ đồ ' + did + ': bộ phận ' + pid + ' chưa có hộp trong sơ đồ');
}

dup(LESSONS.map((l) => l.id), 'Bài học');
dup(QUESTIONS.map((q) => q.id), 'Câu hỏi');
for (const l of LESSONS) {
  const at = 'Bài ' + l.id;
  if (!MODULES.some((m) => m.id === l.module)) err(at + ': module không tồn tại (' + l.module + ')');
  if (l.blocks.length === 0) err(at + ': không có nội dung');
  if (!l.blocks.some((b) => b.t === 'answer30')) err(at + ': thiếu khối answer30');
  if (l.sources.length === 0) err(at + ': thiếu sources');
  for (const [i, b] of l.blocks.entries()) {
    const bat = at + ' khối ' + (i + 1);
    if (b.t === 'photo' && !PHOTOS[b.id]) err(bat + ': ảnh không tồn tại (' + b.id + ')');
    if (b.t === 'photos') for (const id of b.ids) if (!PHOTOS[id]) err(bat + ': ảnh không tồn tại (' + id + ')');
    if (b.t === 'figure' && !FIGURES[b.id]) err(bat + ': sơ đồ minh họa không tồn tại (' + b.id + ')');
    if (b.t === 'sim' && !SIM_IDS.includes(b.id)) err(bat + ': sơ đồ không tồn tại (' + b.id + ')');
    if (b.t === 'widget' && !WIDGET_IDS.includes(b.id)) err(bat + ': widget không tồn tại (' + b.id + ')');
    if (b.t === 'link') {
      const m = b.to.match(/^\/hoc\/(.+)$/);
      if (m && !LESSON_BY_ID[m[1]]) err(bat + ': liên kết tới bài không tồn tại (' + m[1] + ')');
    }
  }
  for (const id of l.deviceIds ?? []) if (!DEVICE_BY_ID[id]) err(at + ': deviceIds không tồn tại (' + id + ')');
}
for (const q of QUESTIONS) {
  const at = 'Câu ' + q.id;
  if (q.kind === 'mcq') {
    if (!q.options || q.options.length < 3) err(at + ': mcq cần ít nhất 3 lựa chọn');
    else if (q.answer === undefined || q.answer < 0 || q.answer >= q.options.length) err(at + ': answer ngoài phạm vi');
  }
  if (q.lessonId && !LESSON_BY_ID[q.lessonId]) err(at + ': lessonId không tồn tại (' + q.lessonId + ')');
  if (q.deviceId && !DEVICE_BY_ID[q.deviceId]) err(at + ': deviceId không tồn tại (' + q.deviceId + ')');
}
for (const p of Object.values(PHOTOS)) {
  if (!existsSync(join('public', 'photos', p.file.split('/').pop() ?? p.file))) err('Ảnh ' + p.file + ': thiếu tệp trong public/photos');
  const pf = join('public', 'photos', p.file.split('/').pop() ?? p.file);
  if (existsSync(pf)) {
    // Tệp phải đúng là ảnh (JPEG, PNG hoặc WebP), không phải trang HTML tải lỗi, và không rỗng.
    const head = readFileSync(pf).subarray(0, 12);
    const jpeg = head[0] === 0xff && head[1] === 0xd8;
    const png = head[0] === 0x89 && head[1] === 0x50;
    const webp = head.subarray(0, 4).toString() === 'RIFF' && head.subarray(8, 12).toString() === 'WEBP';
    if (!jpeg && !png && !webp) err('Ảnh ' + p.file + ': nội dung không phải ảnh hợp lệ');
    if (statSync(pf).size < 5000) err('Ảnh ' + p.file + ': tệp quá nhỏ, có thể bị hỏng');
  }
  if (!p.alt) err('Ảnh ' + p.file + ': thiếu mô tả alt');
  if (!p.author || !p.license || !p.page) err('Ảnh ' + p.file + ': thiếu tác giả, giấy phép hoặc liên kết gốc');
}
const procIds = new Set<string>();
for (const p of PROCEDURES) {
  if (procIds.has(p.id)) err('Quy trình trùng id: ' + p.id);
  procIds.add(p.id);
  if (p.steps.length === 0) err('Quy trình ' + p.id + ': không có bước nào');
  for (const l of p.lessons ?? []) if (!LESSON_BY_ID[l]) err('Quy trình ' + p.id + ': bài không tồn tại (' + l + ')');
  if (p.kind === 'Biểu mẫu' && !p.template) err('Biểu mẫu ' + p.id + ': thiếu văn bản mẫu');
}
for (const m of MODULES) if (!LESSONS.some((l) => l.module === m.id)) err('Mô-đun ' + m.id + ' không có bài nào');
for (const p of PATHS) {
  for (const id of p.modules) if (!MODULES.some((m) => m.id === id)) err('Lộ trình ' + p.id + ': mô-đun không tồn tại (' + id + ')');
  for (const d of p.blueprint) for (const lid of d.lessons ?? []) if (!LESSON_BY_ID[lid]) err('Lộ trình ' + p.id + ' / ' + d.name + ': bài không tồn tại (' + lid + ')');
  for (const d of p.blueprint) if (d.module && !MODULES.some((m) => m.id === d.module)) err('Lộ trình ' + p.id + ' / ' + d.name + ': mô-đun không tồn tại (' + d.module + ')');
}
// Quy ước chữ: không dùng gạch dài (em dash, en dash) trong nội dung và mã nguồn.
const walk = (dir: string): string[] => readdirSync(dir).flatMap((f) => { const p = join(dir, f); return statSync(p).isDirectory() ? walk(p) : [p]; });
for (const f of walk('src').filter((x) => /\.(ts|tsx|css)$/.test(x))) {
  const t = readFileSync(f, 'utf8');
  if (/[\u2013\u2014]/.test(t)) err(f.replace(/\\/g, '/') + ': có gạch dài, đổi sang dấu "-"');
}
const qFlags = QUESTIONS.filter((q) => q.needsVerify).map((q) => 'câu ' + q.id);
const flags = DEVICES.flatMap((d) => d.specs.filter((s) => s.needsVerify).map((s) => `${d.id}: ${s.label}`));

console.log(`Thiết bị: ${DEVICES.length} · Thiết bị nhỏ: ${EQUIPMENT.length} · Phòng: ${ROOMS.length} · Bài: ${LESSONS.length} · Câu hỏi: ${QUESTIONS.length}`);
console.log(`Quy trình: ${PROCEDURES.length}`);
console.log(`Giá trị còn cờ cần kiểm chứng: ${flags.length + qFlags.length}`);
for (const f of [...flags, ...qFlags]) console.log(`  - ${f}`);

if (errors.length) {
  console.error(`\n${errors.length} lỗi:`);
  for (const e of errors) console.error(`  ✗ ${e}`);
  process.exit(1);
}
console.log('Nội dung hợp lệ.');
