import type { Device, Iface } from './device.ts';
import { shortName } from './device.ts';
import type { Route } from './show.ts';
import type { StpView } from './extra.ts';

/* Những gì một thiết bị "nhìn thấy" khi nằm trên bàn nối mạng. Bàn tính sẵn rồi gắn vào world.net;
   trong Lab mạng (một thiết bị) thì world.net không có và các lệnh dùng láng giềng giả lập như cũ. */

export interface CdpEntry { dev: string; platform: string; cap: string; local: string; port: string; ip?: string }
export interface ArpEntry { ip: string; mac: string; ifname: string }
export interface MacEntry { vlan: number; mac: string; port: string }
export interface OspfDbArea { area: number; routers: { rid: string; links: number }[]; nets: { ip: string; adv: string }[]; summaries: { net: string; adv: string }[] }
export interface NetView {
  /** Số thứ tự thiết bị, dùng để sinh địa chỉ MAC */
  n: number;
  ospf: Route[];
  db: OspfDbArea[];
  stp: Record<number, StpView>;
  cdp: CdpEntry[];
  arp: ArpEntry[];
  macs: MacEntry[];
}

/** Các lệnh cần cả mạng (ping, traceroute). Bàn nối mạng gắn vào ngay trước khi chạy lệnh và gỡ ngay sau đó. */
export interface NetHook { ping: (ip: string, source?: string) => string; trace: (ip: string) => string }
export const hook: { net?: NetHook } = {};

const hex = (v: number, w: number) => v.toString(16).padStart(w, '0');
/** MAC theo cách viết của Cisco: 0019.55NN.PPPP. Cổng ảo và bridge ID dùng đuôi 0000. */
export function macFor(n: number, port: number): string { return `0019.55${hex(n & 255, 2)}.${hex(port, 4)}`; }
export function ifMac(d: Device, name: string): string {
  const parent = name.split('.')[0]!;
  const phys = d.ifaces.filter((i) => /Ethernet/.test(i.name) && !i.name.includes('.'));
  return macFor(d.world.net?.n ?? 0, phys.findIndex((i) => i.name === parent) + 1);
}

const pad = (s: string | number, n: number) => { const t = String(s); return t.length >= n ? t + ' ' : t + ' '.repeat(n - t.length); };
const cdpIf = (name: string) => name.replace(/^GigabitEthernet/, 'Gig ').replace(/^FastEthernet/, 'Fas ');

export function showCdp(d: Device): string {
  const L = ['Capability Codes: R - Router, T - Trans Bridge, B - Source Route Bridge', '                  S - Switch, H - Host, I - IGMP, r - Repeater, P - Phone', '', 'Device ID        Local Intrfce     Holdtme    Capability  Platform  Port ID'];
  for (const c of d.world.net?.cdp ?? []) L.push(pad(c.dev, 17) + pad(cdpIf(c.local), 18) + pad('150', 11) + pad(c.cap, 12) + pad(c.platform, 10) + cdpIf(c.port));
  L.push('', `Total cdp entries displayed : ${d.world.net?.cdp.length ?? 0}`);
  return L.join('\n');
}
export function showCdpDetail(d: Device): string {
  return (d.world.net?.cdp ?? []).map((c) => ['-------------------------', `Device ID: ${c.dev}`, 'Entry address(es):', ...(c.ip ? [`  IP address: ${c.ip}`] : []), `Platform: cisco ${c.platform},  Capabilities: ${c.cap === 'R' ? 'Router' : 'Switch'}`, `Interface: ${c.local},  Port ID (outgoing port): ${c.port}`, 'Holdtime : 150 sec'].join('\n')).join('\n');
}
export function showArp(d: Device, own: (i: Iface) => boolean): string {
  const L = ['Protocol  Address          Age (min)  Hardware Addr   Type   Interface'];
  const row = (ip: string, age: string, mac: string, ifn: string) => L.push(pad('Internet', 10) + pad(ip, 17) + age.padStart(8) + '   ' + pad(mac, 16) + pad('ARPA', 7) + ifn);
  for (const i of d.ifaces) if (i.ip && own(i)) row(i.ip, '-', ifMac(d, i.name), i.name);
  for (const a of d.world.net?.arp ?? []) row(a.ip, '0', a.mac, a.ifname);
  return L.join('\n');
}
export function showMacTable(d: Device): string {
  const rows = [...(d.world.net?.macs ?? [])].sort((a, b) => a.vlan - b.vlan || a.mac.localeCompare(b.mac));
  return ['          Mac Address Table', '-------------------------------------------', '', 'Vlan    Mac Address       Type        Ports', '----    -----------       --------    -----',
    ...rows.map((r) => `${String(r.vlan).padStart(4)}    ${pad(r.mac, 18)}${pad('DYNAMIC', 12)}${shortName(r.port)}`), `Total Mac Addresses for this criterion: ${rows.length}`].join('\n');
}
