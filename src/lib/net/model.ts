import { findIface, makeDevice } from '../cli/device.ts';
import type { Device } from '../cli/device.ts';
import { ipToInt, isIp, isMask, maskToPrefix } from '../cli/net.ts';

/* Mô hình của bàn nối mạng: thiết bị, cáp và cấu hình. Không chứa thứ gì suy ra được
   (đèn cổng, STP, bảng định tuyến), các phần đó nằm ở sim.ts. */

export type NodeKind = 'router' | 'switch' | 'pc' | 'server';
export interface HostCfg { name: string; ip: string; mask: string; gw: string }
export interface NetNode { id: string; n: number; kind: NodeKind; x: number; y: number; dev?: Device; host?: HostCfg }
export interface Cable { id: string; a: string; ap: string; b: string; bp: string }
export interface NetState { nodes: NetNode[]; cables: Cable[]; seq: number }

export const W = 960;
export const H = 540;
export const MAX_NODES = 24;
export const KIND_NAME: Record<NodeKind, string> = { router: 'Router', switch: 'Switch', pc: 'PC', server: 'Máy chủ' };
const PREFIX: Record<NodeKind, string> = { router: 'R', switch: 'SW', pc: 'PC', server: 'SRV' };

export const emptyNet = (): NetState => ({ nodes: [], cables: [], seq: 0 });
export const isHost = (k: NodeKind) => k === 'pc' || k === 'server';
export const nameOf = (x: NetNode) => x.dev?.hostname ?? x.host?.name ?? x.id;
export const nodeOf = (s: NetState, id: string) => s.nodes.find((x) => x.id === id);

const snap = (v: number, max: number) => Math.round(Math.min(max - 50, Math.max(50, v)) / 10) * 10;

export function addNode(s: NetState, kind: NodeKind, x: number, y: number, name?: string, id?: string): NetState {
  if (s.nodes.length >= MAX_NODES) return s;
  const n = s.seq + 1;
  let k = 1;
  while (s.nodes.some((q) => nameOf(q).toLowerCase() === (PREFIX[kind] + k).toLowerCase())) k++;
  const label = name ?? PREFIX[kind] + k;
  const node: NetNode = { id: id ?? `n${n}`, n, kind, x: snap(x, W), y: snap(y, H) };
  if (isHost(kind)) node.host = { name: label, ip: '', mask: '255.255.255.0', gw: '' };
  else node.dev = makeDevice({ kind: kind as 'router' | 'switch', hostname: label, links: [] });
  return { ...s, nodes: [...s.nodes, node], seq: n };
}
export const moveNode = (s: NetState, id: string, x: number, y: number): NetState => ({ ...s, nodes: s.nodes.map((q) => (q.id === id ? { ...q, x: snap(x, W), y: snap(y, H) } : q)) });
export const removeNode = (s: NetState, id: string): NetState => ({ ...s, nodes: s.nodes.filter((q) => q.id !== id), cables: s.cables.filter((c) => c.a !== id && c.b !== id) });

/** Cổng cắm cáp được (không tính Vlan, Loopback, Tunnel, giao diện con). */
export function portsOf(x: NetNode): string[] {
  if (x.host) return ['eth0'];
  return x.dev!.ifaces.filter((i) => /Ethernet/.test(i.name) && !i.name.includes('.')).map((i) => i.name);
}
export const cableAt = (s: NetState, id: string, port: string) => s.cables.find((c) => (c.a === id && c.ap === port) || (c.b === id && c.bp === port));
export const freePorts = (s: NetState, x: NetNode) => portsOf(x).filter((p) => !cableAt(s, x.id, p));

/** Cổng gợi ý khi nối: switch với switch hoặc router thì ưu tiên cổng Gigabit, nối với máy thì dùng cổng thường. */
export function suggestPort(s: NetState, x: NetNode, peer: NodeKind): string | undefined {
  const free = freePorts(s, x);
  if (x.kind !== 'switch' || isHost(peer)) return free[0];
  return free.find((p) => p.startsWith('Gig')) ?? free[0];
}
export function connect(s: NetState, a: string, ap: string, b: string, bp: string): NetState {
  const A = nodeOf(s, a), B = nodeOf(s, b);
  if (!A || !B || a === b || !freePorts(s, A).includes(ap) || !freePorts(s, B).includes(bp)) return s;
  return { ...s, cables: [...s.cables, { id: `c${s.seq + 1}`, a, ap, b, bp }], seq: s.seq + 1 };
}
export const unplug = (s: NetState, id: string): NetState => ({ ...s, cables: s.cables.filter((c) => c.id !== id) });

export const setHost = (s: NetState, id: string, h: HostCfg): NetState => ({ ...s, nodes: s.nodes.map((q) => (q.id === id ? { ...q, host: h } : q)) });
export const setDev = (s: NetState, id: string, dev: Device): NetState => ({ ...s, nodes: s.nodes.map((q) => (q.id === id ? { ...q, dev } : q)) });

/** Lỗi khi nhập địa chỉ cho máy. Trả về theo từng ô. Gateway khác mạng là cấu hình sai nhưng vẫn cho lưu, như máy thật. */
export function hostErrors(h: HostCfg): Partial<Record<keyof HostCfg, string>> {
  const e: Partial<Record<keyof HostCfg, string>> = {};
  if (!h.name.trim()) e.name = 'Đặt tên cho máy.';
  if (h.ip && !isIp(h.ip)) e.ip = 'Địa chỉ IPv4 gồm bốn số từ 0 đến 255, ví dụ 192.168.10.11.';
  if (!isMask(h.mask) || maskToPrefix(h.mask) < 1) e.mask = 'Mặt nạ không hợp lệ. Ví dụ 255.255.255.0.';
  if (h.gw && !isIp(h.gw)) e.gw = 'Địa chỉ gateway không hợp lệ.';
  if (h.ip && !e.ip && !e.mask && maskToPrefix(h.mask) < 31) {
    const inv = ~ipToInt(h.mask)! >>> 0;
    const bits = (ipToInt(h.ip)! & inv) >>> 0;
    if (bits === 0) e.ip = 'Đây là địa chỉ mạng, không đặt cho máy được.';
    else if (bits === inv) e.ip = 'Đây là địa chỉ quảng bá, không đặt cho máy được.';
  }
  return e;
}

/** Bỏ phần suy ra được trước khi lưu, để bản lưu gọn và không bao giờ cũ. */
export function strip(d: Device): Device {
  const blank = makeDevice({ kind: d.kind, hostname: '', links: [] }).world;
  return { ...d, events: [], world: blank, ifaces: d.ifaces.map((i) => { const { peerTrunk: _p, ...rest } = i; return { ...rest, link: /^(Loopback|Tunnel)|\./.test(i.name) }; }) };
}
export const ifOf = (x: NetNode | undefined, name: string) => (x?.dev ? findIface(x.dev, name) : undefined);
