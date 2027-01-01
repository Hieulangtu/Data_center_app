import type { Device, Iface, OspfPeer } from './device.ts';
import { findIface, isSub, opTrunk, shortName } from './device.ts';
import { ifMac } from './netview.ts';
import { bgpRoutes, bpduguardOn, globalRunningExtra, bgpRunning, hsrpOwnsVip, ifaceRunningExtra } from './extra.ts';
import { v6IfaceRunning, v6RouterRunning, v6RoutesRunning } from './ipv6.ts';
import { inSubnet, intToIp, ipToInt, isIp, matchesWildcard, maskToPrefix, networkOf, prefixToMask } from './net.ts';

export interface IfStatus { status: 'up' | 'down' | 'administratively down'; proto: 'up' | 'down' }

export function carriesVlan(i: Iface, v: number): boolean {
  if (opTrunk(i)) {
    if (i.trunkVlans === 'all') return true;
    return expandVlans(i.trunkVlans).includes(v);
  }
  return i.vlan === v;
}

export function expandVlans(spec: string): number[] {
  const out: number[] = [];
  for (const part of spec.split(',')) {
    const m = /^(\d+)(?:-(\d+))?$/.exec(part.trim());
    if (!m) continue;
    const a = Number(m[1]);
    const b = m[2] ? Number(m[2]) : a;
    for (let v = a; v <= b && v <= 4094; v++) out.push(v);
  }
  return out;
}

export function ifStatus(d: Device, i: Iface): IfStatus {
  if (i.shutdown) return { status: 'administratively down', proto: 'down' };
  if (d.kind === 'switch' && i.link && d.world.bpduPorts.includes(i.name) && bpduguardOn(d, i)) return { status: 'down', proto: 'down' };
  if (i.name.startsWith('Loopback')) return { status: 'up', proto: 'up' };
  if (i.name.startsWith('Tunnel')) return { status: 'up', proto: tunnelProtoUp(d, i) ? 'up' : 'down' };
  if (i.name.startsWith('Vlan')) {
    const v = Number(i.name.slice(4));
    const exists = d.vlans.some((x) => x.id === v);
    const active = d.ifaces.some((p) => !p.name.startsWith('Vlan') && !p.shutdown && p.link && carriesVlan(p, v));
    return exists && active ? { status: 'up', proto: 'up' } : { status: 'down', proto: 'down' };
  }
  if (isSub(i)) { const p = findIface(d, i.name.split('.')[0]!); return p ? ifStatus(d, p) : { status: 'down', proto: 'down' }; }
  return i.link ? { status: 'up', proto: 'up' } : { status: 'down', proto: 'down' };
}

export interface Route { code: 'C' | 'L' | 'S' | 'O' | 'O IA' | 'O E2' | 'D' | 'B'; net: string; mask: string; via?: string; ifname?: string; ad: number; metric: number }

const isTunnel = (i: Iface) => i.name.startsWith('Tunnel');

function connectedUp(d: Device, vrf?: string): Iface[] {
  return d.ifaces.filter((i) => i.ip && i.mask && i.vrf === vrf && ifStatus(d, i).proto === 'up');
}

/* ---------- GRE ---------- */

/** Giao diện nguồn của đường hầm (khai báo bằng tên cổng hoặc địa chỉ IP). */
export function tunnelSourceIface(d: Device, i: Iface): Iface | undefined {
  const src = i.tun?.source;
  if (!src) return undefined;
  return isIp(src) ? d.ifaces.find((x) => x.ip === src) : d.ifaces.find((x) => x.name === src);
}

/** Các tuyến "underlay": chỉ gồm cổng thường và tuyến tĩnh đi qua cổng thường (không đi qua đường hầm). */
function underlayRoutes(d: Device): { net: string; mask: string }[] {
  const conn = d.ifaces.filter((i) => !isTunnel(i) && i.ip && i.mask && !i.vrf && ifStatus(d, i).proto === 'up');
  const out = conn.map((i) => ({ net: networkOf(i.ip!, i.mask!), mask: i.mask! }));
  for (const r of d.routes) {
    if (r.vrf) continue;
    if (conn.some((i) => inSubnet(r.next, i.ip!, i.mask!))) out.push({ net: r.net, mask: r.mask });
  }
  return out;
}

/** Giao thức đường hầm lên khi có nguồn đang up và đích tới được bằng đường underlay (không đệ quy qua chính đường hầm). */
export function tunnelProtoUp(d: Device, i: Iface): boolean {
  const t = i.tun;
  if (!t?.source || !t.dest || i.shutdown) return false;
  const s = tunnelSourceIface(d, i);
  if (!s || !s.ip || isTunnel(s) || s.shutdown || ifStatus(d, s).proto !== 'up') return false;
  return underlayRoutes(d).some((r) => inSubnet(t.dest!, r.net, r.mask));
}

/** GRE không có trạng thái: hai đầu chỉ thông khi mỗi bên trỏ đúng địa chỉ của bên kia và cùng mạng con đường hầm. */
export function greOk(d: Device, i: Iface): boolean {
  if (!tunnelProtoUp(d, i) || !i.ip || !i.mask) return false;
  const remote = d.world.greRemotes.find((r) => r.addr === i.tun!.dest);
  const src = tunnelSourceIface(d, i);
  return !!remote && !!src && remote.expectSource === src.ip && inSubnet(remote.tunnelIp, i.ip, i.mask);
}

/* ---------- OSPF ---------- */

export function ospfRid(d: Device): string {
  if (d.ospf?.routerId) return d.ospf.routerId;
  const usable = d.ifaces.filter((i) => i.ip && !i.vrf && !i.shutdown);
  const highest = (list: Iface[]) => list.map((i) => i.ip!).sort((a, b) => (ipToInt(b) ?? 0) - (ipToInt(a) ?? 0))[0];
  return highest(usable.filter((i) => i.name.startsWith('Loopback'))) ?? highest(usable) ?? '0.0.0.0';
}

export function ospfPassive(d: Device, name: string): boolean {
  const o = d.ospf;
  if (!o) return false;
  return o.passiveDefault ? !o.nonPassive.includes(name) : o.passive.includes(name);
}

export function ospfCost(d: Device, i: Iface): number {
  return i.ospfCost ?? Math.max(1, Math.floor((d.ospf?.refBw ?? 100) / 1000));
}

export function ospfIfArea(d: Device, i: Iface): number | undefined {
  if (!d.ospf || !i.ip) return undefined;
  return d.ospf.nets.find((n) => matchesWildcard(i.ip!, n.net, n.wild))?.area;
}

export function ospfNeighbors(d: Device): OspfPeer[] {
  if (!d.ospf) return [];
  const o = d.ospf;
  return d.world.ospfPeers.filter((p) => {
    const i = findIface(d, p.ifname);
    if (!i || !i.ip || ifStatus(d, i).proto !== 'up') return false;
    if (ospfPassive(d, i.name)) return false;
    if (!o.nets.some((n) => n.area === p.area && matchesWildcard(i.ip!, n.net, n.wild))) return false;
    const hello = i.ospfHello ?? 10;
    const dead = i.ospfDead ?? hello * 4;
    const pHello = p.hello ?? 10;
    if (hello !== pHello || dead !== (p.dead ?? pHello * 4)) return false;
    return !!p.stub === o.stubAreas.includes(p.area);
  });
}

export type OspfRole = 'DR' | 'BDR' | 'DROTHER' | 'P2P';

/** Bầu DR và BDR trên đoạn mạng của giao diện i (đơn giản hóa: priority cao nhất, bằng nhau thì router ID lớn nhất). */
export function ospfDr(d: Device, i: Iface): { dr: string; bdr: string; role: OspfRole } {
  const me = ospfRid(d);
  if (i.ospfNet === 'point-to-point') return { dr: '', bdr: '', role: 'P2P' };
  const peers = ospfNeighbors(d).filter((p) => p.ifname === i.name);
  let dr: string;
  let bdr: string;
  if (d.world.drSnapshot && peers.length > 0) ({ dr, bdr } = d.world.drSnapshot);
  else {
    const cands = [{ rid: me, pri: i.ospfPri ?? 1 }, ...peers.map((p) => ({ rid: p.routerId, pri: p.priority ?? 1 }))]
      .filter((c) => c.pri > 0)
      .sort((a, b) => b.pri - a.pri || (ipToInt(b.rid) ?? 0) - (ipToInt(a.rid) ?? 0));
    dr = cands[0]?.rid ?? '';
    bdr = cands[1]?.rid ?? '';
  }
  return { dr, bdr, role: me === dr ? 'DR' : me === bdr ? 'BDR' : 'DROTHER' };
}

/* ---------- EIGRP ---------- */

function eigrpNetMatches(ip: string, n: { net: string; wild?: string }): boolean {
  if (n.wild) return matchesWildcard(ip, n.net, n.wild);
  const first = Number(ip.split('.')[0]);
  const mask = first < 128 ? '255.0.0.0' : first < 192 ? '255.255.0.0' : '255.255.255.0';
  return inSubnet(ip, n.net, mask);
}

export function eigrpIfaceOn(d: Device, i: Iface): boolean {
  const e = d.eigrp;
  return !!e && !!i.ip && !i.vrf && e.nets.some((n) => eigrpNetMatches(i.ip!, n));
}

export function eigrpNeighbors(d: Device) {
  const e = d.eigrp;
  if (!e) return [];
  return d.world.eigrpPeers.filter((p) => {
    const i = findIface(d, p.ifname);
    return p.as === e.as && !!i && !!i.ip && ifStatus(d, i).proto === 'up' && !e.passive.includes(i.name) && eigrpIfaceOn(d, i);
  });
}

export interface EigrpPath { via: string; ifname: string; fd: number; rd: number; feasible: boolean; installed: boolean }
export interface EigrpEntry { net: string; mask: string; best: number; paths: EigrpPath[] }

/** Bảng topology: successor là đường có FD nhỏ nhất; feasible successor có RD nhỏ hơn FD tốt nhất; variance cho phép cài thêm các đường FD lớn hơn. */
export function eigrpTopology(d: Device): EigrpEntry[] {
  const e = d.eigrp;
  if (!e) return [];
  const byNet = new Map<string, EigrpPath[]>();
  for (const p of eigrpNeighbors(d)) {
    for (const r of p.routes) {
      const list = byNet.get(r.net) ?? [];
      list.push({ via: p.peerIp, ifname: p.ifname, fd: r.fd, rd: r.rd, feasible: false, installed: false });
      byNet.set(r.net, list);
    }
  }
  const out: EigrpEntry[] = [];
  for (const [net, paths] of byNet) {
    const best = Math.min(...paths.map((x) => x.fd));
    paths.sort((a, b) => a.fd - b.fd);
    for (const x of paths) x.feasible = x.fd === best || x.rd < best;
    let installed = 0;
    for (const x of paths) {
      if (x.feasible && x.fd <= best * e.variance && installed < e.maxPaths) { x.installed = true; installed++; }
    }
    const [n, len] = net.split('/');
    out.push({ net: n!, mask: prefixToMask(Number(len)), best, paths: paths.filter((x) => x.feasible) });
  }
  return out;
}

/* ---------- Bảng định tuyến ---------- */

export function computeRoutes(d: Device, vrf?: string, noBgp = false): Route[] {
  const routes: Route[] = [];
  const up = connectedUp(d, vrf);
  for (const i of up) {
    routes.push({ code: 'C', net: networkOf(i.ip!, i.mask!), mask: i.mask!, ifname: i.name, ad: 0, metric: 0 });
    routes.push({ code: 'L', net: i.ip!, mask: '255.255.255.255', ifname: i.name, ad: 0, metric: 0 });
  }
  const resolve = (nh: string) => up.find((i) => inSubnet(nh, i.ip!, i.mask!));
  for (const r of d.routes) {
    if (r.vrf !== vrf) continue;
    const out = resolve(r.next);
    if (out) routes.push({ code: 'S', net: r.net, mask: r.mask, via: r.next, ifname: out.name, ad: r.ad, metric: 0 });
  }
  if (vrf) return routes;
  if (d.kind === 'switch' && d.defaultGateway) {
    const out = resolve(d.defaultGateway);
    if (out) routes.push({ code: 'S', net: '0.0.0.0', mask: '0.0.0.0', via: d.defaultGateway, ifname: out.name, ad: 1, metric: 0 });
  }
  // Trên bàn nối mạng, đường OSPF do SPF của cả mạng tính sẵn
  if (d.world.net) routes.push(...d.world.net.ospf);
  else for (const p of ospfNeighbors(d)) {
    const i = findIface(d, p.ifname)!;
    const base = ospfCost(d, i) + (p.cost ?? 1);
    for (const adv of p.advertises) {
      const [n, len] = adv.split('/');
      routes.push({ code: 'O', net: n!, mask: prefixToMask(Number(len)), via: p.peerIp, ifname: p.ifname, ad: 110, metric: base });
    }
    for (const adv of p.interArea ?? []) {
      const [n, len] = adv.split('/');
      routes.push({ code: 'O IA', net: n!, mask: prefixToMask(Number(len)), via: p.peerIp, ifname: p.ifname, ad: 110, metric: base + 1 });
    }
  }
  for (const en of eigrpTopology(d)) {
    for (const x of en.paths) if (x.installed) routes.push({ code: 'D', net: en.net, mask: en.mask, via: x.via, ifname: x.ifname, ad: 90, metric: x.fd });
  }
  if (!noBgp) routes.push(...bgpRoutes(d, routes));
  return routes;
}

/** Chỉ giữ đường được cài: cùng một mạng thì AD nhỏ nhất thắng, rồi tới metric trong cùng nguồn. */
export function installed(routes: Route[]): Route[] {
  return routes.filter((r) => !routes.some((x) => x.net === r.net && x.mask === r.mask && (x.ad < r.ad || (x.ad === r.ad && x.code === r.code && r.code.startsWith('O') && x.metric < r.metric))));
}

/** Ping giả lập: trả về true nếu có đường tới đích và đích có trong "thế giới" của bài lab. */
export function canReach(d: Device, ip: string, vrf?: string): boolean {
  if (ipToInt(ip) === null) return false;
  if (connectedUp(d, vrf).some((i) => i.ip === ip)) return true;
  if (!vrf && hsrpOwnsVip(d, ip)) return true;
  if (!d.world.hosts.includes(ip)) return false;
  const routes = computeRoutes(d, vrf).filter((r) => r.code !== 'L' && inSubnet(ip, r.net, r.mask));
  if (routes.length === 0) return false;
  routes.sort((a, b) => maskToPrefix(b.mask) - maskToPrefix(a.mask) || a.ad - b.ad || a.metric - b.metric);
  const best = routes[0]!;
  const egress = best.ifname ? findIface(d, best.ifname) : undefined;
  if (egress && isTunnel(egress) && !greOk(d, egress)) return false;
  if (best.code === 'C') return true;
  return !!best.via && d.world.hosts.includes(best.via);
}


const pad = (s: string, n: number) => (s.length >= n ? s + ' ' : s + ' '.repeat(n - s.length));

export function showIpIntBrief(d: Device): string {
  const lines = [pad('Interface', 23) + pad('IP-Address', 16) + pad('OK?', 4) + pad('Method', 7) + pad('Status', 22) + 'Protocol'];
  for (const i of d.ifaces) {
    const st = ifStatus(d, i);
    lines.push(pad(i.name, 23) + pad(i.ip ?? 'unassigned', 16) + pad('YES', 4) + pad(i.ip ? 'manual' : 'unset', 7) + pad(st.status, 22) + st.proto);
  }
  return lines.join('\n');
}

export function showVlanBrief(d: Device): string {
  const lines = [pad('VLAN Name', 38) + pad('Status', 10) + 'Ports', '---- -------------------------------- --------- -------------------------------'];
  for (const v of [...d.vlans].sort((a, b) => a.id - b.id)) {
    const ports = d.ifaces
      .filter((p) => !p.name.startsWith('Vlan') && !opTrunk(p) && p.vlan === v.id)
      .map((p) => shortName(p.name));
    const head = pad(String(v.id), 5) + pad(v.name, 33) + pad('active', 10);
    if (ports.length === 0) { lines.push(head.trimEnd()); continue; }
    for (let k = 0; k < ports.length; k += 4) {
      const chunk = ports.slice(k, k + 4).join(', ');
      lines.push((k === 0 ? head : ' '.repeat(48)) + chunk + (k + 4 < ports.length ? ',' : ''));
    }
  }
  return lines.join('\n');
}

export function showTrunk(d: Device): string {
  const trunks = d.ifaces.filter((i) => opTrunk(i) && !i.shutdown);
  if (trunks.length === 0) return '';
  const out = [pad('Port', 12) + pad('Mode', 9) + pad('Encapsulation', 15) + pad('Status', 14) + 'Native vlan'];
  for (const i of trunks) out.push(pad(shortName(i.name), 12) + pad(i.swMode === 'trunk' ? 'on' : 'auto', 9) + pad(i.swMode === 'trunk' ? '802.1q' : 'n-802.1q', 15) + pad(i.link ? 'trunking' : 'not-trunking', 14) + i.nativeVlan);
  out.push('', pad('Port', 12) + 'Vlans allowed on trunk');
  for (const i of trunks) out.push(pad(shortName(i.name), 12) + (i.trunkVlans === 'all' ? '1-4094' : i.trunkVlans));
  out.push('', pad('Port', 12) + 'Vlans allowed and active in management domain');
  for (const i of trunks) {
    const allowed = i.trunkVlans === 'all' ? d.vlans.map((v) => v.id) : expandVlans(i.trunkVlans);
    out.push(pad(shortName(i.name), 12) + d.vlans.map((v) => v.id).filter((v) => allowed.includes(v)).join(','));
  }
  return out.join('\n');
}

export type RouteFilter = 'ospf' | 'eigrp' | 'static' | 'connected' | 'bgp';

export function showIpRoute(d: Device, vrf?: string, filter?: RouteFilter): string {
  let routes = installed(computeRoutes(d, vrf));
  if (filter) {
    const codes: Record<RouteFilter, string[]> = { ospf: ['O', 'O IA', 'O E2'], eigrp: ['D'], static: ['S'], connected: ['C', 'L'], bgp: ['B'] };
    routes = routes.filter((r) => codes[filter].includes(r.code));
  }
  const head = [
    ...(vrf ? [`Routing Table: ${vrf}`] : []),
    'Codes: L - local, C - connected, S - static, O - OSPF, IA - OSPF inter area, E2 - OSPF external type 2, D - EIGRP, B - BGP',
    '       * - candidate default',
    '',
  ];
  const hasDefault = routes.find((r) => r.net === '0.0.0.0' && r.mask === '0.0.0.0');
  head.push(hasDefault ? `Gateway of last resort is ${hasDefault.via} to network 0.0.0.0` : 'Gateway of last resort is not set', '');
  const sorted = [...routes].sort((a, b) => (ipToInt(a.net) ?? 0) - (ipToInt(b.net) ?? 0));
  const body: string[] = [];
  sorted.forEach((r, k) => {
    const p = maskToPrefix(r.mask);
    const prev = sorted[k - 1];
    if (r.code === 'C' || r.code === 'L') { body.push(`${pad(r.code, 3)}${r.net}/${p} is directly connected, ${r.ifname}`); return; }
    const same = prev && prev.code === r.code && prev.net === r.net && prev.mask === r.mask;
    if (same) body.push(`${' '.repeat(24)}[${r.ad}/${r.metric}] via ${r.via}, ${r.ifname}`);
    else body.push(`${pad(r.net === '0.0.0.0' && r.mask === '0.0.0.0' ? (r.code.includes(' ') ? r.code.replace(' ', '*') : r.code + '*') : r.code, 3)}${r.net}/${p} [${r.ad}/${r.metric}] via ${r.via}, ${r.ifname}`);
  });
  return [...head, ...body].join('\n');
}

export function showOspfNeighbor(d: Device): string {
  const n = ospfNeighbors(d);
  if (n.length === 0) return '';
  const out = [pad('Neighbor ID', 16) + pad('Pri', 4) + pad('State', 14) + pad('Dead Time', 11) + pad('Address', 16) + 'Interface'];
  for (const p of n) {
    const i = findIface(d, p.ifname)!;
    const dr = ospfDr(d, i);
    let state: string;
    if (p.stuck) state = p.routerId === dr.dr ? 'EXSTART/DR' : p.routerId === dr.bdr ? 'EXSTART/BDR' : 'EXSTART/  -';
    else if (dr.role === 'P2P') state = 'FULL/  -';
    else if (p.routerId === dr.dr) state = 'FULL/DR';
    else if (p.routerId === dr.bdr) state = 'FULL/BDR';
    else if (dr.role === 'DROTHER') state = '2WAY/DROTHER';
    else state = 'FULL/DROTHER';
    out.push(pad(p.routerId, 16) + pad(String(p.priority ?? 1), 4) + pad(state, 14) + pad('00:00:34', 11) + pad(p.peerIp, 16) + shortName(p.ifname));
  }
  return out.join('\n');
}

export function showOspfInterfaceBrief(d: Device): string {
  if (!d.ospf) return '';
  const out = [pad('Interface', 13) + pad('PID', 6) + pad('Area', 16) + pad('IP Address/Mask', 19) + pad('Cost', 6) + pad('State', 9) + 'Nbrs F/C'];
  for (const i of d.ifaces) {
    const area = ospfIfArea(d, i);
    if (area === undefined) continue;
    const nbrs = ospfNeighbors(d).filter((p) => p.ifname === i.name);
    const role = ospfDr(d, i).role;
    const full = nbrs.filter((p) => !p.stuck).filter((p) => role === 'P2P' || role !== 'DROTHER' || p.routerId === ospfDr(d, i).dr || p.routerId === ospfDr(d, i).bdr).length;
    const state = ifStatus(d, i).proto !== 'up' ? 'DOWN' : role === 'P2P' ? 'P2P' : role;
    out.push(pad(shortName(i.name), 13) + pad(String(d.ospf.pid), 6) + pad(String(area), 16) + pad(`${i.ip}/${maskToPrefix(i.mask!)}`, 19) + pad(String(ospfCost(d, i)), 6) + pad(state, 9) + `${full}/${nbrs.length}`);
  }
  return out.join('\n');
}

export function showOspfInterface(d: Device, i: Iface): string {
  const area = ospfIfArea(d, i);
  if (!d.ospf || area === undefined || !i.ip || !i.mask) return `${i.name} is ${ifStatus(d, i).status}, line protocol is ${ifStatus(d, i).proto}\n  OSPF not enabled on this interface`;
  const st = ifStatus(d, i);
  const out = [`${i.name} is ${st.status}, line protocol is ${st.proto}`, `  Internet Address ${i.ip}/${maskToPrefix(i.mask)}, Area ${area}, Attached via Network Statement`];
  const rid = ospfRid(d);
  const dr = ospfDr(d, i);
  const type = i.ospfNet === 'point-to-point' ? 'POINT_TO_POINT' : 'BROADCAST';
  out.push(`  Process ID ${d.ospf.pid}, Router ID ${rid}, Network Type ${type}, Cost: ${ospfCost(d, i)}`);
  out.push(`  Transmit Delay is 1 sec, State ${dr.role === 'P2P' ? 'POINT_TO_POINT' : dr.role}, Priority ${i.ospfPri ?? 1}`);
  const nbrs = ospfNeighbors(d).filter((p) => p.ifname === i.name);
  if (dr.role !== 'P2P' && dr.dr) {
    const drPeer = nbrs.find((p) => p.routerId === dr.dr);
    out.push(`  Designated Router (ID) ${dr.dr}, Interface address ${dr.dr === rid ? i.ip : drPeer?.peerIp ?? '0.0.0.0'}`);
    if (dr.bdr) {
      const bdrPeer = nbrs.find((p) => p.routerId === dr.bdr);
      out.push(`  Backup Designated router (ID) ${dr.bdr}, Interface address ${dr.bdr === rid ? i.ip : bdrPeer?.peerIp ?? '0.0.0.0'}`);
    }
  }
  if (ospfPassive(d, i.name)) out.push('  No Hellos (Passive interface)');
  else {
    const hello = i.ospfHello ?? 10;
    out.push(`  Timer intervals configured, Hello ${hello}, Dead ${i.ospfDead ?? hello * 4}, Wait ${i.ospfDead ?? hello * 4}, Retransmit 5`);
    out.push(`  Neighbor Count is ${nbrs.length}, Adjacent neighbor count is ${nbrs.filter((p) => !p.stuck).length}`);
  }
  return out.join('\n');
}

export function showOspfGeneral(d: Device): string {
  if (!d.ospf) return '';
  const o = d.ospf;
  const areas = [...new Set(o.nets.map((n) => n.area))].sort((a, b) => a - b);
  const stub = areas.filter((a) => o.stubAreas.includes(a)).length;
  const out = [` Routing Process "ospf ${o.pid}" with ID ${ospfRid(d)}`];
  if (areas.length > 1 && areas.includes(0)) out.push(' It is an area border router');
  out.push(` Reference bandwidth unit is ${o.refBw} mbps`);
  out.push(` Number of areas in this router is ${areas.length}. ${areas.length - stub} normal ${stub} stub 0 nssa`);
  for (const a of areas) {
    out.push(`    Area ${a === 0 ? 'BACKBONE(0)' : a}${o.stubAreas.includes(a) ? ' (Stub)' : ''}`);
    const n = d.ifaces.filter((i) => ospfIfArea(d, i) === a).length;
    out.push(`        Number of interfaces in this area is ${n}`);
  }
  return out.join('\n');
}

export function showOspfDatabase(d: Device): string {
  if (!d.ospf) return '';
  const rid = ospfRid(d);
  const areas = [...new Set(d.ospf.nets.map((n) => n.area))].sort((a, b) => a - b);
  const out = [`            OSPF Router with ID (${rid}) (Process ID ${d.ospf.pid})`];
  const nbrs = ospfNeighbors(d);
  let seq = 3;
  if (d.world.net) {
    const row = (id: string, adv: string, tail: string) => pad(id, 16) + pad(adv, 16) + pad('120', 12) + pad('0x80000003', 11) + tail;
    for (const a of d.world.net.db) {
      out.push('', `                Router Link States (Area ${a.area})`, '', 'Link ID         ADV Router      Age         Seq#       Checksum Link count', ...a.routers.map((r) => row(r.rid, r.rid, pad('0x00A1B2', 9) + r.links)));
      if (a.nets.length) out.push('', `                Net Link States (Area ${a.area})`, '', 'Link ID         ADV Router      Age         Seq#       Checksum', ...a.nets.map((n) => row(n.ip, n.adv, '0x00C3D4')));
      if (a.summaries.length) out.push('', `                Summary Net Link States (Area ${a.area})`, '', 'Link ID         ADV Router      Age         Seq#       Checksum', ...a.summaries.map((n) => row(n.net, n.adv, '0x00E5F6')));
    }
    return out.join('\n');
  }
  for (const a of areas) {
    out.push('', `                Router Link States (Area ${a})`, '', 'Link ID         ADV Router      Age         Seq#       Checksum Link count');
    const ids = [rid, ...nbrs.filter((p) => p.area === a).map((p) => p.routerId)];
    for (const id of [...new Set(ids)]) out.push(pad(id, 16) + pad(id, 16) + pad(String(100 + seq * 7), 12) + pad(`0x8000000${seq}`, 11) + pad('0x00A1B2', 9) + '2');
    const ia = nbrs.filter((p) => p.area === a).flatMap((p) => (p.interArea ?? []).map((n) => ({ net: n.split('/')[0]!, adv: p.routerId })));
    if (ia.length) {
      out.push('', `                Summary Net Link States (Area ${a})`, '', 'Link ID         ADV Router      Age         Seq#       Checksum');
      for (const x of ia) out.push(pad(x.net, 16) + pad(x.adv, 16) + pad('60', 12) + pad('0x80000001', 11) + '0x00E5F6');
    }
    seq++;
  }
  return out.join('\n');
}

export function showEigrpNeighbors(d: Device): string {
  const e = d.eigrp;
  const n = eigrpNeighbors(d);
  if (!e || n.length === 0) return '';
  const out = [`EIGRP-IPv4 Neighbors for AS(${e.as})`, 'H   Address         Interface   Hold Uptime   SRTT   RTO  Q  Seq', '                                    (sec)         (ms)       Cnt Num'];
  n.forEach((p, k) => out.push(pad(String(k), 4) + pad(p.peerIp, 16) + pad(shortName(p.ifname), 12) + pad('13', 5) + pad('00:05:12', 9) + pad('1', 7) + pad('200', 5) + pad('0', 3) + String(k + 3)));
  return out.join('\n');
}

export function showEigrpInterfaces(d: Device): string {
  const e = d.eigrp;
  if (!e) return '';
  const on = d.ifaces.filter((i) => eigrpIfaceOn(d, i) && !e.passive.includes(i.name) && ifStatus(d, i).proto === 'up');
  const out = [`EIGRP-IPv4 Interfaces for AS(${e.as})`, '                              Xmit Queue   PeerQ        Mean   Pacing Time   Multicast    Pending', 'Interface              Peers  Un/Reliable  Un/Reliable  SRTT   Un/Reliable   Flow Timer   Routes'];
  for (const i of on) out.push(pad(shortName(i.name), 23) + pad(String(eigrpNeighbors(d).filter((p) => p.ifname === i.name).length), 7) + pad('0/0', 13) + pad('0/0', 13) + pad('1', 7) + pad('0/0', 14) + pad('50', 13) + '0');
  return out.join('\n');
}

export function showEigrpTopology(d: Device): string {
  const e = d.eigrp;
  if (!e) return '';
  const rid = e.routerId ?? ospfRid(d);
  const out = [`EIGRP-IPv4 Topology Table for AS(${e.as})/ID(${rid})`, 'Codes: P - Passive, A - Active, U - Update, Q - Query, R - Reply,', '       r - reply Status, s - sia Status', ''];
  for (const i of d.ifaces) {
    if (!eigrpIfaceOn(d, i) || ifStatus(d, i).proto !== 'up') continue;
    out.push(`P ${networkOf(i.ip!, i.mask!)}/${maskToPrefix(i.mask!)}, 1 successors, FD is 2816`, `        via Connected, ${i.name}`);
  }
  for (const en of eigrpTopology(d)) {
    const succ = en.paths.filter((x) => x.fd === en.best).length;
    out.push(`P ${en.net}/${maskToPrefix(en.mask)}, ${succ} successors, FD is ${en.best}`);
    for (const x of en.paths) out.push(`        via ${x.via} (${x.fd}/${x.rd}), ${x.ifname}`);
  }
  return out.join('\n');
}

export function showIpVrf(d: Device): string {
  if (d.vrfs.length === 0) return '';
  const out = ['  Name                             Default RD          Interfaces'];
  for (const v of d.vrfs) {
    const ifs = d.ifaces.filter((i) => i.vrf === v.name).map((i) => shortName(i.name));
    out.push('  ' + pad(v.name, 33) + pad(v.rd ?? '<not set>', 20) + (ifs[0] ?? ''));
    for (const x of ifs.slice(1)) out.push(' '.repeat(55) + x);
  }
  return out.join('\n');
}

export function showIpProtocols(d: Device): string {
  const parts: string[] = [];
  if (d.ospf) {
    const o = d.ospf;
    const out = [`Routing Protocol is "ospf ${o.pid}"`, ` Router ID ${ospfRid(d)}`, ' Routing for Networks:'];
    for (const n of o.nets) out.push(`    ${n.net} ${n.wild} area ${n.area}`);
    if (o.passiveDefault) out.push(' Passive Interface(s): all interfaces by default');
    else if (o.passive.length) { out.push(' Passive Interface(s):'); for (const p of o.passive) out.push(`    ${p}`); }
    parts.push(out.join('\n'));
  }
  if (d.eigrp) {
    const e = d.eigrp;
    const out = [`Routing Protocol is "eigrp ${e.as}"`, `  EIGRP-IPv4 Protocol for AS(${e.as})`, '    Metric weight K1=1, K2=0, K3=1, K4=0, K5=0', `    Automatic Summarization: ${e.autoSummary ? 'enabled' : 'disabled'}`, `    Maximum path: ${e.maxPaths}`, `    Variance multiplier: ${e.variance}`, '    Routing for Networks:'];
    for (const n of e.nets) out.push(`      ${n.net}${n.wild ? ' ' + n.wild : ''}`);
    if (e.passive.length) { out.push('    Passive Interface(s):'); for (const p of e.passive) out.push(`      ${shortName(p)}`); }
    parts.push(out.join('\n'));
  }
  return parts.join('\n\n');
}

export function showAccessLists(d: Device): string {
  if (d.acls.length === 0) return '';
  return d.acls.map((a) => {
    const head = `${a.kind === 'standard' ? 'Standard' : 'Extended'} IP access list ${a.name}`;
    return [head, ...a.rules.map((r, k) => `    ${(k + 1) * 10} ${r}`)].join('\n');
  }).join('\n');
}

export function showPortSecurity(d: Device): string {
  const on = d.ifaces.filter((i) => i.ps.enabled);
  if (on.length === 0) return 'Secure Port  MaxSecureAddr  CurrentAddr  SecurityViolation  Security Action\n(không có cổng nào bật port-security)';
  const out = ['Secure Port  MaxSecureAddr  CurrentAddr  SecurityViolation  Security Action', '                (Count)       (Count)          (Count)'];
  for (const i of on) out.push(pad(shortName(i.name), 13) + pad(String(i.ps.max), 14) + pad('0', 13) + pad('0', 18) + (i.ps.violation === 'shutdown' ? 'Shutdown' : i.ps.violation === 'restrict' ? 'Restrict' : 'Protect'));
  return out.join('\n');
}

export function showInterface(d: Device, i: Iface): string {
  const st = ifStatus(d, i);
  const out = [`${i.name} is ${st.status}, line protocol is ${st.proto}`];
  if (d.world.net && /Ethernet/.test(i.name)) out.push(`  Hardware is ${i.name.startsWith('Gig') ? 'Gigabit' : 'Fast'} Ethernet, address is ${ifMac(d, i.name)} (bia ${ifMac(d, i.name)})`);
  if (i.desc) out.push(`  Description: ${i.desc}`);
  if (i.ip && i.mask) out.push(`  Internet address is ${i.ip}/${maskToPrefix(i.mask)}`);
  if (i.dot1q) out.push(`  Encapsulation 802.1Q Virtual LAN, Vlan ID  ${i.dot1q}.`);
  if (d.kind === 'switch' && !i.name.startsWith('Vlan')) out.push(`  Switchport mode: ${i.swMode}, access VLAN ${i.vlan}`);
  if (i.vrf) out.push(`  VRF: ${i.vrf}`);
  if (isTunnel(i)) {
    out.push('  Hardware is Tunnel', `  MTU ${i.ipMtu ?? 17916} bytes, BW 100 Kbit/sec`);
    const src = tunnelSourceIface(d, i);
    out.push(i.tun?.source ? `  Tunnel source ${src?.ip ?? i.tun.source}${src ? ` (${src.name})` : ''}, destination ${i.tun.dest ?? 'unset'}` : '  Tunnel source unset, destination unset');
    out.push('  Tunnel protocol/transport GRE/IP');
  }
  return out.join('\n');
}

function fakeHash(s: string): string {
  let h = 5381;
  for (const ch of s) h = ((h * 33) ^ ch.charCodeAt(0)) >>> 0;
  return '$1$mERr$' + h.toString(36).padStart(8, '0') + 'hQe0Rnq7yj3x';
}

function pw(d: Device, v: string): string {
  return d.passEnc ? `7 ${[...v].map((c) => (c.charCodeAt(0) ^ 0x2a).toString(16).padStart(2, '0')).join('').toUpperCase()}` : v;
}

export function showRunning(d: Device): string {
  const L: string[] = ['Building configuration...', '', 'Current configuration : 1024 bytes', '!', 'version 15.2'];
  if (d.passEnc) L.push('service password-encryption');
  L.push('!', `hostname ${d.hostname}`, '!');
  if (d.enableSecret) L.push(`enable secret 5 ${fakeHash(d.enableSecret)}`);
  if (d.enablePassword) L.push(`enable password ${pw(d, d.enablePassword)}`);
  if (d.enableSecret || d.enablePassword) L.push('!');
  if (d.domain) L.push(`ip domain-name ${d.domain}`);
  for (const u of d.users) L.push(`username ${u.name} secret 5 ${fakeHash(u.secret)}`);
  if (d.domain || d.users.length) L.push('!');
  if (d.sshVersion) L.push(`ip ssh version ${d.sshVersion}`, '!');
  if (d.v6.routing) L.push('ipv6 unicast-routing', '!');
  for (const v of d.vrfs) {
    if (v.style === 'ip') { L.push(`ip vrf ${v.name}`); if (v.rd) L.push(` rd ${v.rd}`); L.push('!'); }
    else { L.push(`vrf definition ${v.name}`); if (v.rd) L.push(` rd ${v.rd}`); L.push(' !', ' address-family ipv4', ' exit-address-family', '!'); }
  }
  for (const v of [...d.vlans].sort((a, b) => a.id - b.id)) if (v.id !== 1) L.push(`vlan ${v.id}`, ` name ${v.name}`, '!');
  for (const i of d.ifaces) {
    L.push(`interface ${i.name}`);
    if (i.desc) L.push(` description ${i.desc}`);
    if (d.kind === 'switch' && !i.name.startsWith('Vlan')) {
      if (i.swMode === 'access') L.push(' switchport mode access');
      if (i.swMode === 'trunk') {
        L.push(' switchport mode trunk');
        if (i.trunkVlans !== 'all') L.push(` switchport trunk allowed vlan ${i.trunkVlans}`);
        if (i.nativeVlan !== 1) L.push(` switchport trunk native vlan ${i.nativeVlan}`);
      }
      if (i.vlan !== 1 && i.swMode !== 'trunk') L.push(` switchport access vlan ${i.vlan}`);
      if (i.ps.enabled) {
        L.push(' switchport port-security');
        if (i.ps.max !== 1) L.push(` switchport port-security maximum ${i.ps.max}`);
        if (i.ps.violation !== 'shutdown') L.push(` switchport port-security violation ${i.ps.violation}`);
        if (i.ps.sticky) L.push(' switchport port-security mac-address sticky');
      }
    }
    if (i.dot1q) L.push(` encapsulation dot1Q ${i.dot1q}${i.dot1qNative ? ' native' : ''}`);
    if (i.vrf) L.push(d.vrfs.find((v) => v.name === i.vrf)?.style === 'definition' ? ` vrf forwarding ${i.vrf}` : ` ip vrf forwarding ${i.vrf}`);
    if (i.ip && i.mask) L.push(` ip address ${i.ip} ${i.mask}`);
    else if (d.kind === 'router' || i.name.startsWith('Vlan')) L.push(' no ip address');
    L.push(...v6IfaceRunning(d, i));
    if (i.ipMtu) L.push(` ip mtu ${i.ipMtu}`);
    if (i.mss) L.push(` ip tcp adjust-mss ${i.mss}`);
    if (i.ospfNet) L.push(` ip ospf network ${i.ospfNet}`);
    if (i.ospfPri !== undefined) L.push(` ip ospf priority ${i.ospfPri}`);
    if (i.ospfCost !== undefined) L.push(` ip ospf cost ${i.ospfCost}`);
    if (i.ospfHello !== undefined) L.push(` ip ospf hello-interval ${i.ospfHello}`);
    if (i.ospfDead !== undefined) L.push(` ip ospf dead-interval ${i.ospfDead}`);
    if (i.tun?.source) L.push(` tunnel source ${i.tun.source}`);
    if (i.tun?.dest) L.push(` tunnel destination ${i.tun.dest}`);
    L.push(...ifaceRunningExtra(i));
    if (i.aclIn) L.push(` ip access-group ${i.aclIn} in`);
    if (i.aclOut) L.push(` ip access-group ${i.aclOut} out`);
    if (i.shutdown) L.push(' shutdown');
    L.push('!');
  }
  if (d.ospf) {
    const o = d.ospf;
    L.push(`router ospf ${o.pid}`);
    if (o.routerId) L.push(` router-id ${o.routerId}`);
    if (o.refBw !== 100) L.push(` auto-cost reference-bandwidth ${o.refBw}`);
    for (const a of o.stubAreas) L.push(` area ${a} stub`);
    if (o.passiveDefault) L.push(' passive-interface default');
    for (const p of o.passive) L.push(` passive-interface ${p}`);
    for (const p of o.nonPassive) L.push(` no passive-interface ${p}`);
    for (const n of o.nets) L.push(` network ${n.net} ${n.wild} area ${n.area}`);
    if (o.defaultOriginate) L.push(' default-information originate');
    L.push('!');
  }
  if (d.eigrp) {
    const e = d.eigrp;
    L.push(`router eigrp ${e.as}`);
    if (e.routerId) L.push(` eigrp router-id ${e.routerId}`);
    for (const n of e.nets) L.push(` network ${n.net}${n.wild ? ' ' + n.wild : ''}`);
    for (const q of e.passive) L.push(` passive-interface ${q}`);
    if (e.variance !== 1) L.push(` variance ${e.variance}`);
    if (e.maxPaths !== 4) L.push(` maximum-paths ${e.maxPaths}`);
    if (!e.autoSummary) L.push(' no auto-summary');
    L.push('!');
  }
  L.push(...v6RouterRunning(d));
  L.push(...bgpRunning(d));
  L.push(...globalRunningExtra(d));
  if (d.defaultGateway) L.push(`ip default-gateway ${d.defaultGateway}`);
  for (const r of d.routes) L.push(`ip route ${r.vrf ? `vrf ${r.vrf} ` : ''}${r.net} ${r.mask} ${r.next}${r.ad !== 1 ? ` ${r.ad}` : ''}`);
  if (d.defaultGateway || d.routes.length) L.push('!');
  if (d.v6.routes.length) L.push(...v6RoutesRunning(d), '!');
  for (const a of d.acls) {
    if (/^\d+$/.test(a.name)) for (const r of a.rules) L.push(`access-list ${a.name} ${r}`);
    else { L.push(`ip access-list ${a.kind} ${a.name}`); for (const r of a.rules) L.push(` ${r}`); }
  }
  if (d.acls.length) L.push('!');
  if (d.banner) L.push(`banner motd ^C${d.banner}^C`, '!');
  const line = (name: string, c: Device['vty']) => {
    L.push(name);
    if (c.password) L.push(` password ${pw(d, c.password)}`);
    if (c.login === 'plain') L.push(' login');
    if (c.login === 'local') L.push(' login local');
    if (c.transport) L.push(` transport input ${c.transport}`);
  };
  line('line con 0', d.console);
  line('line vty 0 4', d.vty);
  L.push('!', 'end');
  return L.join('\n');
}

export { intToIp };
