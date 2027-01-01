import { addNode, connect, emptyNet, nodeOf, setDev, setHost, strip, unplug } from '../lib/net/model.ts';
import type { NetState } from '../lib/net/model.ts';
import { build } from '../lib/net/sim.ts';
import type { Net } from '../lib/net/sim.ts';
import { ping } from '../lib/net/trace.ts';
import { runDev } from '../lib/net/exec.ts';
import { noLearn } from '../lib/net/sim.ts';
import { ospfNeighbors } from '../lib/cli/show.ts';

/* Bài trên Bàn nối mạng. Bài dựng bắt đầu từ bàn có sẵn thiết bị, bài sự cố bắt đầu từ mạng đã hỏng. */

export interface Goal { text: string; hint: string; check: (n: Net, s: NetState) => boolean }
/** Một bước của lời giải: nối cáp, đặt địa chỉ cho máy, hoặc gõ lệnh trên một thiết bị. */
export type Fix = { cable: [string, string, string, string] } | { host: string; ip: string; mask?: string; gw?: string } | { dev: string; lines: string[] };
export interface Mission { id: string; title: string; level: 'Dựng' | 'Sự cố'; brief: string; plan: string[][]; goals: Goal[]; start: () => NetState; fix: Fix[]; lessons: { id: string; label: string }[] }

export function applyFix(s: NetState, f: Fix): { state: NetState; outs: string[] } {
  if ('cable' in f) return { state: connect(s, ...f.cable), outs: [] };
  if ('host' in f) { const h = nodeOf(s, f.host)!.host!; return { state: setHost(s, f.host, { name: h.name, ip: f.ip, mask: f.mask ?? '255.255.255.0', gw: f.gw ?? '' }), outs: [] }; }
  const outs: string[] = [];
  const d = nodeOf(s, f.dev)!.dev!;
  let st = setDev(s, f.dev, { ...d, mode: 'config', ctx: [] });
  for (const l of f.lines) { const r = runDev(st, f.dev, l, noLearn()); st = r.state; outs.push(r.out); }
  const e = nodeOf(st, f.dev)!.dev!;
  return { state: setDev(st, f.dev, strip({ ...e, mode: 'user', ctx: [] })), outs };
}
const apply = (s: NetState, ...fs: Fix[]) => fs.reduce((q, f) => applyFix(q, f).state, s);
type Put = ['router' | 'switch' | 'pc' | 'server', string, number, number];
const table = (...list: Put[]) => list.reduce((s, [k, name, x, y]) => addNode(s, k, x, y, name, name.toLowerCase()), emptyNet());

const ipOf = (n: Net, id: string) => n.nodes.get(id)?.host?.ip ?? '';
export const reach = (n: Net, a: string, b: string) => { const ip = ipOf(n, b); return !!ip && n.nodes.has(a) && ping(n, a, ip, noLearn()).ok; };
const host = (id: string, ip: string, gw = '') => (n: Net) => { const h = n.nodes.get(id)?.host; return h?.ip === ip && h.mask === '255.255.255.0' && (!gw || h.gw === gw); };
const full = (n: Net, id: string, count: number) => { const d = n.nodes.get(id)?.dev; return !!d && ospfNeighbors(d).filter((p) => !p.stuck).length >= count; };
const G0 = 'GigabitEthernet0/0', G1 = 'GigabitEthernet0/1', G2 = 'GigabitEthernet0/2';
const F = (k: number) => `FastEthernet0/${k}`;
const M24 = '255.255.255.0';

/** Cắt từng dây giữa các router rồi thử lại: còn thông thì mới là dự phòng thật. */
const survives = (s: NetState, a: string, b: string) => {
  const links = s.cables.filter((c) => nodeOf(s, c.a)?.kind === 'router' && nodeOf(s, c.b)?.kind === 'router');
  return links.length >= 3 && links.every((c) => reach(build(unplug(s, c.id)), a, b));
};

const access = (port: number | string, vlan: number) => [`interface ${typeof port === 'number' ? `fa0/${port}` : port}`, 'switchport mode access', `switchport access vlan ${vlan}`];

/* Mạng hai VLAN, hai switch, một router, đang chạy tốt: dùng cho bài sự cố và sơ đồ mẫu */
const campus = () => apply(
  table(['router', 'R1', 480, 80], ['switch', 'SW1', 320, 230], ['switch', 'SW2', 640, 230], ['pc', 'PC1', 180, 410], ['pc', 'PC2', 360, 410], ['pc', 'PC3', 580, 410], ['server', 'SRV1', 780, 410]),
  { cable: ['r1', G0, 'sw1', G1] }, { cable: ['sw1', G2, 'sw2', G2] },
  { cable: ['sw1', F(1), 'pc1', 'eth0'] }, { cable: ['sw1', F(2), 'pc2', 'eth0'] }, { cable: ['sw2', F(1), 'pc3', 'eth0'] }, { cable: ['sw2', F(2), 'srv1', 'eth0'] },
  { host: 'pc1', ip: '192.168.10.11', gw: '192.168.10.1' }, { host: 'pc2', ip: '192.168.20.12', gw: '192.168.20.1' }, { host: 'pc3', ip: '192.168.10.13', gw: '192.168.10.1' }, { host: 'srv1', ip: '192.168.20.50', gw: '192.168.20.1' },
  { dev: 'sw1', lines: ['vlan 10', 'name NHANVIEN', 'vlan 20', 'name MAYCHU', ...access(1, 10), ...access(2, 20), 'interface g0/1', 'switchport mode trunk', 'interface g0/2', 'switchport mode trunk'] },
  { dev: 'sw2', lines: ['vlan 10', 'name NHANVIEN', 'vlan 20', 'name MAYCHU', ...access(1, 10), ...access(2, 20), 'interface g0/2', 'switchport mode trunk'] },
  { dev: 'r1', lines: ['interface g0/0', 'no shutdown', 'interface g0/0.10', 'encapsulation dot1q 10', `ip address 192.168.10.1 ${M24}`, 'interface g0/0.20', 'encapsulation dot1q 20', `ip address 192.168.20.1 ${M24}`] },
);

const branches = () => apply(
  table(['router', 'R1', 330, 130], ['router', 'R2', 630, 130], ['switch', 'SW1', 330, 290], ['switch', 'SW2', 630, 290], ['pc', 'PC1', 240, 440], ['pc', 'PC2', 720, 440]),
  { cable: ['r1', G0, 'sw1', G1] }, { cable: ['r2', G0, 'sw2', G1] }, { cable: ['r1', G1, 'r2', G1] }, { cable: ['sw1', F(1), 'pc1', 'eth0'] }, { cable: ['sw2', F(1), 'pc2', 'eth0'] },
);

const triangle = () => apply(
  table(['router', 'R1', 480, 90], ['router', 'R2', 280, 260], ['router', 'R3', 680, 260], ['pc', 'PC1', 480, 450], ['pc', 'PC2', 140, 420], ['pc', 'PC3', 820, 420]),
  { cable: ['r1', G1, 'r2', G1] }, { cable: ['r1', G2, 'r3', G1] }, { cable: ['r2', G2, 'r3', G2] }, { cable: ['r2', G0, 'pc2', 'eth0'] }, { cable: ['r3', G0, 'pc3', 'eth0'] }, { cable: ['r1', G0, 'pc1', 'eth0'] },
  { host: 'pc1', ip: '192.168.1.10', gw: '192.168.1.1' }, { host: 'pc2', ip: '192.168.2.10', gw: '192.168.2.1' }, { host: 'pc3', ip: '192.168.3.10', gw: '192.168.3.1' },
  { dev: 'r1', lines: ['interface g0/0', `ip address 192.168.1.1 ${M24}`, 'no shutdown', 'interface g0/1', 'ip address 10.0.12.1 255.255.255.252', 'no shutdown', 'interface g0/2', 'ip address 10.0.13.1 255.255.255.252', 'no shutdown'] },
  { dev: 'r2', lines: ['interface g0/0', `ip address 192.168.2.1 ${M24}`, 'no shutdown', 'interface g0/1', 'ip address 10.0.12.2 255.255.255.252', 'no shutdown', 'interface g0/2', 'ip address 10.0.23.1 255.255.255.252', 'no shutdown'] },
  { dev: 'r3', lines: ['interface g0/0', `ip address 192.168.3.1 ${M24}`, 'no shutdown', 'interface g0/1', 'ip address 10.0.13.2 255.255.255.252', 'no shutdown', 'interface g0/2', 'ip address 10.0.23.2 255.255.255.252', 'no shutdown'] },
);
const ospf = (r: number, lan = r) => ['router ospf 1', `router-id ${r}.${r}.${r}.${r}`, `network 192.168.${lan}.0 0.0.0.255 area 0`, 'network 10.0.0.0 0.0.255.255 area 0', 'passive-interface g0/0'];

export const SAMPLES: { id: string; title: string; text: string; make: () => NetState }[] = [
  { id: 'campus', title: 'Văn phòng hai VLAN', text: 'Hai switch nối trunk, một router định tuyến giữa hai VLAN.', make: campus },
  { id: 'triangle', title: 'Ba router OSPF', text: 'Tam giác có đường dự phòng. Rút một dây rồi ping lại.', make: () => apply(triangle(), { dev: 'r1', lines: ospf(1) }, { dev: 'r2', lines: ospf(2) }, { dev: 'r3', lines: ospf(3) }) },
  {
    id: 'ring', title: 'Ba switch thành vòng', text: 'Xem STP chặn cổng nào, rồi rút dây cho cổng đó mở ra.',
    make: () => apply(
      table(['switch', 'SW1', 480, 110], ['switch', 'SW2', 290, 290], ['switch', 'SW3', 670, 290], ['pc', 'PC1', 200, 450], ['pc', 'PC2', 760, 450]),
      { cable: ['sw1', G1, 'sw2', G1] }, { cable: ['sw1', G2, 'sw3', G1] }, { cable: ['sw2', G2, 'sw3', G2] }, { cable: ['sw2', F(1), 'pc1', 'eth0'] }, { cable: ['sw3', F(1), 'pc2', 'eth0'] },
      { host: 'pc1', ip: '192.168.1.10' }, { host: 'pc2', ip: '192.168.1.20' },
    ),
  },
];

export const NET_MISSIONS: Mission[] = [
  {
    id: 'hai-may', title: 'Hai máy, một switch', level: 'Dựng',
    brief: 'Nối hai máy vào SW1 rồi đặt địa chỉ để chúng ping được nhau. Hai máy cùng mạng nên chưa cần router.',
    plan: [['Máy', 'Địa chỉ', 'Mặt nạ'], ['PC1', '192.168.1.10', M24], ['PC2', '192.168.1.20', M24]],
    start: () => table(['switch', 'SW1', 480, 180], ['pc', 'PC1', 320, 380], ['pc', 'PC2', 640, 380]),
    goals: [
      { text: 'Cả hai máy đã cắm vào SW1', hint: 'Bấm "Nối cáp", bấm PC1, bấm SW1, rồi bấm Nối.', check: (n) => ['pc1', 'pc2'].every((p) => n.peers.get(`${p}|eth0`)?.node === 'sw1') },
      { text: 'PC1 và PC2 có đúng địa chỉ', hint: 'Bấm vào máy để mở bảng địa chỉ.', check: (n) => host('pc1', '192.168.1.10')(n) && host('pc2', '192.168.1.20')(n) },
      { text: 'PC1 ping được PC2', hint: 'Mở cửa sổ lệnh của PC1, gõ ping 192.168.1.20.', check: (n) => reach(n, 'pc1', 'pc2') },
    ],
    fix: [{ cable: ['pc1', 'eth0', 'sw1', F(1)] }, { cable: ['pc2', 'eth0', 'sw1', F(2)] }, { host: 'pc1', ip: '192.168.1.10' }, { host: 'pc2', ip: '192.168.1.20' }],
    lessons: [{ id: 'm3-switch', label: 'Switch chuyển khung thế nào' }],
  },
  {
    id: 'hai-vlan', title: 'Hai VLAN trên hai switch', level: 'Dựng',
    brief: 'Nhân viên ở VLAN 10, máy in và camera ở VLAN 20. Mỗi VLAN trải trên cả hai switch, nên dây nối hai switch phải là trunk. Hai VLAN không được thấy nhau.',
    plan: [['Máy', 'Cổng', 'VLAN'], ['PC1', 'SW1 Fa0/1', '10'], ['PC2', 'SW1 Fa0/2', '20'], ['PC3', 'SW2 Fa0/1', '10'], ['PC4', 'SW2 Fa0/2', '20']],
    start: () => apply(
      table(['switch', 'SW1', 320, 180], ['switch', 'SW2', 640, 180], ['pc', 'PC1', 220, 390], ['pc', 'PC2', 400, 390], ['pc', 'PC3', 560, 390], ['pc', 'PC4', 740, 390]),
      { cable: ['sw1', G1, 'sw2', G1] }, { cable: ['sw1', F(1), 'pc1', 'eth0'] }, { cable: ['sw1', F(2), 'pc2', 'eth0'] }, { cable: ['sw2', F(1), 'pc3', 'eth0'] }, { cable: ['sw2', F(2), 'pc4', 'eth0'] },
      { host: 'pc1', ip: '192.168.10.11' }, { host: 'pc2', ip: '192.168.10.12' }, { host: 'pc3', ip: '192.168.10.13' }, { host: 'pc4', ip: '192.168.10.14' },
    ),
    goals: [
      { text: 'SW1 và SW2 đều có VLAN 10 và 20', hint: 'vlan 10, rồi vlan 20, trên cả hai switch. Kiểm tra bằng show vlan brief.', check: (n) => ['sw1', 'sw2'].every((s) => [10, 20].every((v) => n.nodes.get(s)?.dev?.vlans.some((q) => q.id === v))) },
      { text: 'PC1 ping được PC3, PC2 ping được PC4', hint: 'Dây nối hai switch phải là trunk: interface g0/1, switchport mode trunk.', check: (n, s) => reach(n, 'pc1', 'pc3') && reach(n, 'pc2', 'pc4') && nodeOf(s, 'sw1')?.dev?.ifaces.find((i) => i.name === F(1))?.vlan === 10 },
      { text: 'PC1 không ping được PC2', hint: 'Bốn máy cùng dải địa chỉ nhưng khác VLAN, nên ARP không sang được nhau.', check: (n) => !reach(n, 'pc1', 'pc2') && !reach(n, 'pc3', 'pc4') && reach(n, 'pc1', 'pc3') },
    ],
    fix: [{ dev: 'sw1', lines: ['vlan 10', 'vlan 20', ...access(1, 10), ...access(2, 20), 'interface g0/1', 'switchport mode trunk'] }, { dev: 'sw2', lines: ['vlan 10', 'vlan 20', ...access(1, 10), ...access(2, 20), 'interface g0/1', 'switchport mode trunk'] }],
    lessons: [{ id: 'm3-vlan', label: 'VLAN và trunk' }],
  },
  {
    id: 'router-on-a-stick', title: 'Cho hai VLAN nói chuyện qua router', level: 'Dựng',
    brief: 'SW1 đã chia VLAN xong. Cấu hình R1 kiểu router-on-a-stick: một dây trunk, mỗi VLAN một giao diện con làm gateway.',
    plan: [['Mạng', 'VLAN', 'Gateway trên R1'], ['192.168.10.0/24', '10', 'Gi0/0.10: 192.168.10.1'], ['192.168.20.0/24', '20', 'Gi0/0.20: 192.168.20.1']],
    start: () => apply(
      table(['router', 'R1', 480, 90], ['switch', 'SW1', 480, 260], ['pc', 'PC1', 330, 430], ['pc', 'PC2', 630, 430]),
      { cable: ['sw1', F(1), 'pc1', 'eth0'] }, { cable: ['sw1', F(2), 'pc2', 'eth0'] }, { cable: ['r1', G0, 'sw1', G1] },
      { host: 'pc1', ip: '192.168.10.11' }, { host: 'pc2', ip: '192.168.20.12' },
      { dev: 'sw1', lines: ['vlan 10', 'vlan 20', ...access(1, 10), ...access(2, 20)] },
    ),
    goals: [
      { text: 'Gi0/1 của SW1 là trunk', hint: 'Router không thương lượng DTP, nên phải đặt tay: switchport mode trunk.', check: (_n, s) => nodeOf(s, 'sw1')?.dev?.ifaces.find((i) => i.name === G1)?.swMode === 'trunk' },
      { text: 'R1 có Gi0/0.10 và Gi0/0.20 đang up/up', hint: 'encapsulation dot1q phải gõ trước ip address. Nhớ no shutdown trên Gi0/0.', check: (n) => { const d = n.nodes.get('r1')?.dev; return !!d && ['192.168.10.1', '192.168.20.1'].every((ip) => ping(n, 'r1', ip, noLearn()).ok); } },
      { text: 'PC1 và PC2 có gateway đúng', hint: 'Gateway của máy là địa chỉ giao diện con cùng VLAN.', check: (n) => host('pc1', '192.168.10.11', '192.168.10.1')(n) && host('pc2', '192.168.20.12', '192.168.20.1')(n) },
      { text: 'PC1 ping được PC2', hint: 'Xem phần Theo gói tin: gói lên R1 mang thẻ 10, xuống mang thẻ 20.', check: (n) => reach(n, 'pc1', 'pc2') },
    ],
    fix: [
      { dev: 'sw1', lines: ['interface g0/1', 'switchport mode trunk'] },
      { dev: 'r1', lines: ['interface g0/0', 'no shutdown', 'interface g0/0.10', 'encapsulation dot1q 10', `ip address 192.168.10.1 ${M24}`, 'interface g0/0.20', 'encapsulation dot1q 20', `ip address 192.168.20.1 ${M24}`] },
      { host: 'pc1', ip: '192.168.10.11', gw: '192.168.10.1' }, { host: 'pc2', ip: '192.168.20.12', gw: '192.168.20.1' },
    ],
    lessons: [{ id: 'm3-vlan', label: 'VLAN và router-on-a-stick' }],
  },
  {
    id: 'hai-chi-nhanh', title: 'Nối hai chi nhánh bằng đường tĩnh', level: 'Dựng',
    brief: 'Cáp đã cắm, máy đã có địa chỉ. Đặt địa chỉ cho hai router và viết đường tĩnh ở cả hai bên.',
    plan: [['Thiết bị', 'Cổng', 'Địa chỉ'], ['R1', 'Gi0/0', '192.168.1.1/24'], ['R1', 'Gi0/1', '10.0.0.1/30'], ['R2', 'Gi0/0', '192.168.2.1/24'], ['R2', 'Gi0/1', '10.0.0.2/30']],
    start: () => apply(branches(), { host: 'pc1', ip: '192.168.1.10', gw: '192.168.1.1' }, { host: 'pc2', ip: '192.168.2.10', gw: '192.168.2.1' }),
    goals: [
      { text: 'PC1 ping được gateway, PC2 ping được gateway', hint: 'Cổng router mặc định bị shutdown. Đặt ip address rồi no shutdown.', check: (n) => ping(n, 'pc1', '192.168.1.1', noLearn()).ok && ping(n, 'pc2', '192.168.2.1', noLearn()).ok },
      { text: 'R1 ping được 10.0.0.2', hint: 'Mặt nạ /30 là 255.255.255.252.', check: (n) => ping(n, 'r1', '10.0.0.2', noLearn()).ok && n.nodes.get('r2')?.dev?.ifaces.some((i) => i.ip === '10.0.0.2') === true },
      { text: 'PC1 ping được PC2', hint: 'R1 cần đường tới 192.168.2.0/24, và R2 cần đường về 192.168.1.0/24. Thiếu một bên là ping hỏng.', check: (n) => reach(n, 'pc1', 'pc2') },
    ],
    fix: [
      { dev: 'r1', lines: ['interface g0/0', `ip address 192.168.1.1 ${M24}`, 'no shutdown', 'interface g0/1', 'ip address 10.0.0.1 255.255.255.252', 'no shutdown', 'exit', `ip route 192.168.2.0 ${M24} 10.0.0.2`] },
      { dev: 'r2', lines: ['interface g0/0', `ip address 192.168.2.1 ${M24}`, 'no shutdown', 'interface g0/1', 'ip address 10.0.0.2 255.255.255.252', 'no shutdown', 'exit', `ip route 192.168.1.0 ${M24} 10.0.0.1`] },
    ],
    lessons: [{ id: 'm3-routing', label: 'Bảng định tuyến' }],
  },
  {
    id: 'tam-giac-ospf', title: 'Ba router OSPF, đứt dây vẫn chạy', level: 'Dựng',
    brief: 'Địa chỉ đã đặt xong. Bật OSPF vùng 0 trên cả ba router để mọi máy thấy nhau, kể cả khi đứt một dây bất kỳ giữa các router.',
    plan: [['Router', 'Router ID', 'Mạng trong OSPF'], ['R1', '1.1.1.1', '192.168.1.0/24 và các mạng 10.0.x.x'], ['R2', '2.2.2.2', '192.168.2.0/24 và các mạng 10.0.x.x'], ['R3', '3.3.3.3', '192.168.3.0/24 và các mạng 10.0.x.x']],
    start: triangle,
    goals: [
      { text: 'Mỗi router có hai láng giềng OSPF ở trạng thái FULL', hint: 'router ospf 1, rồi network <mạng> <wildcard> area 0. Kiểm tra bằng show ip ospf neighbor.', check: (n) => ['r1', 'r2', 'r3'].every((r) => full(n, r, 2)) },
      { text: 'Ba máy ping được nhau', hint: 'Mạng LAN cũng phải có lệnh network, không thì router khác không biết tới nó.', check: (n) => reach(n, 'pc1', 'pc2') && reach(n, 'pc2', 'pc3') && reach(n, 'pc1', 'pc3') },
      { text: 'Không gửi Hello ra cổng nối máy', hint: 'passive-interface g0/0 trong router ospf 1.', check: (n) => ['r1', 'r2', 'r3'].every((r) => { const o = n.nodes.get(r)?.dev?.ospf; return !!o && (o.passiveDefault ? !o.nonPassive.includes(G0) : o.passive.includes(G0)); }) },
      { text: 'Đứt bất kỳ dây nào giữa ba router, PC1 vẫn ping được PC2 và PC3', hint: 'Mục này tự thử cắt từng dây. Cả ba đoạn nối phải chạy OSPF.', check: (_n, s) => survives(s, 'pc1', 'pc2') && survives(s, 'pc1', 'pc3') },
    ],
    fix: [{ dev: 'r1', lines: ospf(1) }, { dev: 'r2', lines: ospf(2) }, { dev: 'r3', lines: ospf(3) }],
    lessons: [{ id: 'm3-ospf-adv', label: 'OSPF' }],
  },
  {
    id: 'may-moi', title: 'Máy mới không vào được máy chủ', level: 'Sự cố',
    brief: 'Phiếu: "PC3 vừa chuyển sang tủ SW2, không vào được máy chủ nào. PC2 ở SW1 cũng mất máy chủ SRV1 từ sáng, sau đợt dọn cấu hình switch." PC1 bình thường.',
    plan: [['Mạng', 'VLAN', 'Gateway'], ['192.168.10.0/24 (PC1, PC3)', '10', '192.168.10.1'], ['192.168.20.0/24 (PC2, SRV1)', '20', '192.168.20.1']],
    start: () => apply(campus(), { dev: 'sw1', lines: ['interface g0/2', 'switchport trunk allowed vlan 1,10'] }, { dev: 'sw2', lines: ['interface fa0/1', 'switchport access vlan 1'] }, { host: 'pc3', ip: '192.168.10.13', gw: '192.168.20.1' }),
    goals: [
      { text: 'PC2 ping được SRV1', hint: 'Hai máy cùng VLAN 20, khác switch. Dây giữa hai switch cho VLAN nào qua? show interfaces trunk.', check: (n) => reach(n, 'pc2', 'srv1') },
      { text: 'PC3 ping được PC1', hint: 'Hai máy phải cùng VLAN 10. Xem show vlan brief trên SW2.', check: (n) => reach(n, 'pc3', 'pc1') },
      { text: 'PC3 ping được SRV1', hint: 'Khác mạng nên phải qua gateway. So gateway của PC3 với bảng quy hoạch.', check: (n) => reach(n, 'pc3', 'srv1') },
    ],
    fix: [{ dev: 'sw1', lines: ['interface g0/2', 'switchport trunk allowed vlan add 20'] }, { dev: 'sw2', lines: ['interface fa0/1', 'switchport access vlan 10'] }, { host: 'pc3', ip: '192.168.10.13', gw: '192.168.10.1' }],
    lessons: [{ id: 'm3-vlan', label: 'VLAN và trunk' }],
  },
  {
    id: 'mot-chieu', title: 'Gói tới nơi nhưng không về', level: 'Sự cố',
    brief: 'Phiếu: "PC1 không ping được PC2. Đội kia nói máy của họ có nhận được gói của mình." Từ R1 thì ping PC2 vẫn được. Tìm xem gói mất ở chiều nào.',
    plan: [['Thiết bị', 'Mạng'], ['PC1, R1 Gi0/0', '192.168.1.0/24'], ['R1, R2 Gi0/1', '10.0.0.0/30'], ['PC2, R2 Gi0/0', '192.168.2.0/24']],
    start: () => apply(branches(), { host: 'pc1', ip: '192.168.1.10', gw: '192.168.1.1' }, { host: 'pc2', ip: '192.168.2.10', gw: '192.168.2.1' },
      { dev: 'r1', lines: ['interface g0/0', `ip address 192.168.1.1 ${M24}`, 'no shutdown', 'interface g0/1', 'ip address 10.0.0.1 255.255.255.252', 'no shutdown', 'exit', `ip route 192.168.2.0 ${M24} 10.0.0.2`] },
      { dev: 'r2', lines: ['interface g0/0', `ip address 192.168.2.1 ${M24}`, 'no shutdown', 'interface g0/1', 'ip address 10.0.0.2 255.255.255.252', 'no shutdown', 'exit', `ip route 192.168.11.0 ${M24} 10.0.0.1`] }),
    goals: [
      { text: 'PC1 ping được PC2', hint: 'R1 ping được vì nguồn là 10.0.0.1, mạng mà R2 nối trực tiếp. Thử trên R1: ping 192.168.2.10 source g0/0.', check: (n) => reach(n, 'pc1', 'pc2') },
      { text: 'R2 có đường về 192.168.1.0/24 và không còn đường gõ nhầm', hint: 'show running-config trên R2, đọc dòng ip route.', check: (_n, s) => { const r = nodeOf(s, 'r2')?.dev?.routes ?? []; return r.some((x) => x.net === '192.168.1.0') && !r.some((x) => x.net === '192.168.11.0'); } },
    ],
    fix: [{ dev: 'r2', lines: [`no ip route 192.168.11.0 ${M24} 10.0.0.1`, `ip route 192.168.1.0 ${M24} 10.0.0.1`] }],
    lessons: [{ id: 'm3-routing', label: 'Bảng định tuyến' }],
  },
  {
    id: 'vong-lap', title: 'TTL expired in transit', level: 'Sự cố',
    brief: 'Phiếu: "Từ PC1 ping máy chủ 192.168.50.10 báo TTL expired in transit." SRV1 nằm sau R3. Hôm qua có người sửa đường mặc định trên R2.',
    plan: [['Đoạn', 'Mạng'], ['PC1, R1', '192.168.1.0/24'], ['R1, R2', '10.0.12.0/30'], ['R2, R3', '10.0.23.0/30'], ['SRV1, R3', '192.168.50.0/24']],
    start: () => apply(
      table(['router', 'R1', 280, 170], ['router', 'R2', 480, 170], ['router', 'R3', 680, 170], ['pc', 'PC1', 180, 380], ['server', 'SRV1', 780, 380]),
      { cable: ['r1', G0, 'pc1', 'eth0'] }, { cable: ['r1', G1, 'r2', G0] }, { cable: ['r2', G1, 'r3', G1] }, { cable: ['r3', G0, 'srv1', 'eth0'] },
      { host: 'pc1', ip: '192.168.1.10', gw: '192.168.1.1' }, { host: 'srv1', ip: '192.168.50.10', gw: '192.168.50.1' },
      { dev: 'r1', lines: ['interface g0/0', `ip address 192.168.1.1 ${M24}`, 'no shutdown', 'interface g0/1', 'ip address 10.0.12.1 255.255.255.252', 'no shutdown', 'exit', 'ip route 0.0.0.0 0.0.0.0 10.0.12.2'] },
      { dev: 'r2', lines: ['interface g0/0', 'ip address 10.0.12.2 255.255.255.252', 'no shutdown', 'interface g0/1', 'ip address 10.0.23.1 255.255.255.252', 'no shutdown', 'exit', `ip route 192.168.1.0 ${M24} 10.0.12.1`, 'ip route 0.0.0.0 0.0.0.0 10.0.12.1'] },
      { dev: 'r3', lines: ['interface g0/0', `ip address 192.168.50.1 ${M24}`, 'no shutdown', 'interface g0/1', 'ip address 10.0.23.2 255.255.255.252', 'no shutdown', 'exit', 'ip route 0.0.0.0 0.0.0.0 10.0.23.1'] },
    ),
    goals: [
      { text: 'PC1 ping được SRV1', hint: 'Gõ tracert 192.168.50.10 trên PC1: hai địa chỉ nào lặp đi lặp lại?', check: (n) => reach(n, 'pc1', 'srv1') },
      { text: 'Đích không tồn tại không còn gây vòng lặp', hint: 'Nếu R1 và R2 còn trỏ đường mặc định vào nhau, mọi địa chỉ lạ đều bị chuyền qua lại. Gỡ đường mặc định sai trên R2.', check: (n) => { const p = ping(n, 'pc1', '203.0.113.9', noLearn()); return !p.ok && p.fail?.code !== 'loop' && reach(n, 'pc1', 'srv1'); } },
    ],
    fix: [{ dev: 'r2', lines: ['no ip route 0.0.0.0 0.0.0.0 10.0.12.1', `ip route 192.168.50.0 ${M24} 10.0.23.2`] }],
    lessons: [{ id: 'm3-routing', label: 'Bảng định tuyến' }],
  },
  {
    id: 'ospf-hong', title: 'Hai phiên OSPF không lên', level: 'Sự cố',
    brief: 'Phiếu: "Sau khi thay R1, máy PC1 không tới được PC2 và PC3." R2 và R3 vẫn thấy nhau và không ai sửa chúng.',
    plan: [['Đoạn', 'Mạng', 'OSPF'], ['R1, R2', '10.0.12.0/30', 'vùng 0, Hello 10'], ['R1, R3', '10.0.13.0/30', 'vùng 0, Hello 10'], ['R2, R3', '10.0.23.0/30', 'vùng 0, Hello 10']],
    start: () => apply(triangle(), { dev: 'r2', lines: ospf(2) }, { dev: 'r3', lines: ospf(3) },
      { dev: 'r1', lines: ['interface g0/1', 'ip ospf hello-interval 30', 'router ospf 1', 'router-id 1.1.1.1', 'network 10.0.12.0 0.0.0.3 area 0', 'network 10.0.13.0 0.0.0.3 area 1', 'passive-interface g0/0'] }),
    goals: [
      { text: 'R1 thấy R2 ở trạng thái FULL', hint: 'show ip ospf interface g0/1 trên hai đầu: Hello và Dead phải giống nhau.', check: (n) => { const d = n.nodes.get('r1')?.dev; return !!d && ospfNeighbors(d).some((p) => p.routerId === '2.2.2.2' && !p.stuck); } },
      { text: 'R1 thấy R3 ở trạng thái FULL', hint: 'show ip ospf interface brief: cột Area của Gi0/2 có giống bên R3 không?', check: (n) => { const d = n.nodes.get('r1')?.dev; return !!d && ospfNeighbors(d).some((p) => p.routerId === '3.3.3.3' && !p.stuck); } },
      { text: 'PC1 ping được PC2 và PC3', hint: 'Láng giềng lên rồi mà vẫn không ping được: R2 có đường tới 192.168.1.0/24 chưa? R1 đã quảng bá mạng đó chưa?', check: (n) => reach(n, 'pc1', 'pc2') && reach(n, 'pc1', 'pc3') },
    ],
    fix: [{ dev: 'r1', lines: ['interface g0/1', 'no ip ospf hello-interval', 'router ospf 1', 'no network 10.0.13.0 0.0.0.3 area 1', 'network 10.0.13.0 0.0.0.3 area 0', 'network 192.168.1.0 0.0.0.255 area 0'] }],
    lessons: [{ id: 'm3-ospf-adv', label: 'OSPF' }],
  },
];
export const missionSolved = (s: NetState, m: Mission) => { const n = build(s); return m.goals.every((g) => g.check(n, s)); };
