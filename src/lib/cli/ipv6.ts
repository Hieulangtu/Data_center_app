import type { Device, Iface, OspfV6Peer } from './device.ts';
import { findIface, shortName } from './device.ts';
import type { Prefix6 } from './ip6.ts';
import { compare6, eui64, inPrefix6, isLinkLocal, network6, norm6, solicitedNode } from './ip6.ts';
import { ipToInt } from './net.ts';
import { ifStatus } from './show.ts';

const pad = (s: string | number, n: number) => { const t = String(s); return t.length >= n ? t + ' ' : t + ' '.repeat(n - t.length); };
const isUp = (d: Device, i: Iface) => ifStatus(d, i).proto === 'up';

/** MAC giả lập, mỗi giao diện một địa chỉ cố định. */
export function macOf(d: Device, i: Iface): number[] { return [0x00, 0x50, 0x56, 0xa1, 0xb2, d.ifaces.indexOf(i) + 1]; }

export const v6On = (i: Iface): boolean => !!i.v6 && (i.v6.addrs.length > 0 || !!i.v6.ll || i.v6.enabled);
/** Link-local đang dùng: đặt tay, hoặc tự tạo theo EUI-64 khi giao diện đã bật IPv6. */
export function linkLocalOf(d: Device, i: Iface): string | undefined {
  return v6On(i) ? i.v6!.ll ?? eui64('FE80::', macOf(d, i)) : undefined;
}
export const mtu6 = (i: Iface): number => i.v6?.mtu ?? 1500;

/* ---------- OSPFv3 ---------- */

/** Router ID 32 bit: đặt tay, hoặc lấy từ IPv4. Không có cả hai thì tiến trình không chạy. */
export function ospf6Rid(d: Device): string | undefined {
  if (d.v6.ospf?.rid) return d.v6.ospf.rid;
  const usable = d.ifaces.filter((i) => i.ip && !i.vrf && !i.shutdown);
  const top = (l: Iface[]) => l.map((i) => i.ip!).sort((a, b) => (ipToInt(b) ?? 0) - (ipToInt(a) ?? 0))[0];
  return top(usable.filter((i) => i.name.startsWith('Loopback'))) ?? top(usable);
}
export function ospf6Passive(d: Device, name: string): boolean {
  const o = d.v6.ospf;
  return !!o && (o.passiveDefault ? !o.nonPassive.includes(name) : o.passive.includes(name));
}
const ospf6Ifaces = (d: Device): Iface[] => (d.v6.ospf ? d.ifaces.filter((i) => i.v6?.area !== undefined && v6On(i)) : []);
export const ospf6Cost = (d: Device, i: Iface): number => i.v6?.cost ?? Math.max(1, Math.floor((d.v6.ospf?.refBw ?? 100) / 1000));
const hello6 = (i: Iface) => i.v6?.hello ?? 10;
const dead6 = (i: Iface) => i.v6?.dead ?? hello6(i) * 4;

export interface Nbr6 { peer: OspfV6Peer; iface: Iface; state: 'FULL' | 'EXSTART' }
export function ospf6Neighbors(d: Device): Nbr6[] {
  const rid = ospf6Rid(d);
  if (!d.v6.routing || !d.v6.ospf || !rid) return [];
  const out: Nbr6[] = [];
  for (const peer of d.world.ospf6Peers) {
    const i = findIface(d, peer.ifname);
    if (!i || !isUp(d, i) || !v6On(i) || ospf6Passive(d, i.name)) continue;
    const ph = peer.hello ?? 10;
    if (i.v6!.area !== peer.area || hello6(i) !== ph || dead6(i) !== (peer.dead ?? ph * 4) || peer.routerId === rid) continue;
    // MTU nằm trong gói Database Description: lệch thì hai bên thấy Hello nhưng không đồng bộ được.
    out.push({ peer, iface: i, state: mtu6(i) === (peer.mtu ?? 1500) ? 'FULL' : 'EXSTART' });
  }
  return out;
}

export type Role6 = 'P2P' | 'DR' | 'BDR' | 'DROTHER' | 'LOOP';
/** Bầu DR, BDR (đơn giản hóa như phần OSPFv2): priority cao nhất, bằng nhau thì router ID lớn nhất. */
export function ospf6Dr(d: Device, i: Iface): { dr: string; bdr: string; role: Role6 } {
  if (i.name.startsWith('Loopback')) return { dr: '', bdr: '', role: 'LOOP' };
  if (i.v6?.net === 'point-to-point') return { dr: '', bdr: '', role: 'P2P' };
  const me = ospf6Rid(d) ?? '';
  const c = [{ rid: me, pri: i.v6?.pri ?? 1 }, ...ospf6Neighbors(d).filter((n) => n.iface === i).map((n) => ({ rid: n.peer.routerId, pri: n.peer.priority ?? 1 }))]
    .filter((x) => x.pri > 0).sort((a, b) => b.pri - a.pri || (ipToInt(b.rid) ?? 0) - (ipToInt(a.rid) ?? 0));
  const dr = c[0]?.rid ?? '';
  const bdr = c[1]?.rid ?? '';
  return { dr, bdr, role: me === dr ? 'DR' : me === bdr ? 'BDR' : 'DROTHER' };
}

/* ---------- Bảng định tuyến ---------- */

export interface Route6 { code: 'C' | 'L' | 'S' | 'O'; net: string; len: number; via?: string; ifname: string; ad: number; metric: number }

/** Các đường được cài vào bảng: với mỗi tiền tố chỉ giữ nguồn có AD, rồi metric, nhỏ nhất. */
export function routes6(d: Device): Route6[] {
  const all: Route6[] = [];
  const up = d.ifaces.filter((i) => !i.vrf && v6On(i) && isUp(d, i));
  for (const i of up) {
    for (const a of i.v6!.addrs) {
      if (a.len < 128) all.push({ code: 'C', net: network6(a.ip, a.len), len: a.len, ifname: i.name, ad: 0, metric: 0 });
      all.push({ code: 'L', net: a.ip, len: 128, ifname: i.name, ad: 0, metric: 0 });
    }
  }
  for (const r of d.v6.routes) {
    const out = r.ifname ? up.find((i) => i.name === r.ifname) : up.find((i) => i.v6!.addrs.some((a) => inPrefix6(r.next, a.ip, a.len)));
    if (out) all.push({ code: 'S', net: r.net, len: r.len, via: r.next, ifname: out.name, ad: r.ad, metric: 0 });
  }
  for (const n of ospf6Neighbors(d)) {
    if (n.state !== 'FULL') continue;
    for (const adv of n.peer.advertises) {
      const [net, len] = adv.split('/');
      all.push({ code: 'O', net: norm6(net!), len: Number(len), via: norm6(n.peer.ll), ifname: n.iface.name, ad: 110, metric: ospf6Cost(d, n.iface) + (n.peer.cost ?? 1) });
    }
  }
  const best = all.filter((r) => !all.some((x) => x.net === r.net && x.len === r.len && (x.ad < r.ad || (x.ad === r.ad && x.metric < r.metric))));
  return best.sort((a, b) => compare6(a.net, b.net) || a.len - b.len);
}

/** Đường sẽ dùng để tới một địa chỉ: tiền tố dài nhất thắng. */
export function lookup6(d: Device, ip: string): Route6 | undefined {
  return routes6(d).filter((r) => inPrefix6(ip, r.net, r.len)).sort((a, b) => b.len - a.len)[0];
}

export interface Ping6 { ok: boolean; ifname?: string }
export function ping6(d: Device, target: string): Ping6 {
  const ip = norm6(target);
  const up = d.ifaces.filter((i) => v6On(i) && isUp(d, i));
  if (isLinkLocal(ip)) {
    const own = up.find((i) => linkLocalOf(d, i) === ip);
    if (own) return { ok: true, ifname: own.name };
    const h = d.world.v6Links.find((x) => norm6(x.ll) === ip && up.some((i) => i.name === x.ifname));
    return h ? { ok: true, ifname: h.ifname } : { ok: false };
  }
  const r = lookup6(d, ip);
  if (!r) return { ok: false };
  if (r.code === 'L') return { ok: true, ifname: r.ifname };
  const hosts = d.world.hosts6.map(norm6);
  if (!hosts.includes(ip)) return { ok: false, ifname: r.ifname };
  if (r.code === 'C') return { ok: true, ifname: r.ifname };
  const hop = r.via!;
  const hopOk = isLinkLocal(hop) ? d.world.v6Links.some((x) => norm6(x.ll) === hop && x.ifname === r.ifname) : hosts.includes(hop);
  return { ok: hopOk, ifname: r.ifname };
}

/* ---------- Lệnh show ---------- */

export function showV6Brief(d: Device): string {
  const out: string[] = [];
  for (const i of d.ifaces) {
    const st = ifStatus(d, i);
    out.push(`${pad(i.name, 22)} [${st.status}/${st.proto}]`);
    const ll = linkLocalOf(d, i);
    if (!ll) { out.push('    unassigned'); continue; }
    out.push(`    ${ll}`, ...i.v6!.addrs.map((a) => `    ${a.ip}`));
  }
  return out.join('\n');
}

export function showV6Interface(d: Device, i: Iface): string {
  const st = ifStatus(d, i);
  const head = `${i.name} is ${st.status}, line protocol is ${st.proto}`;
  const ll = linkLocalOf(d, i);
  if (!ll) return `${head}\n  IPv6 is disabled`;
  const out = [head, `  IPv6 is enabled, link-local address is ${ll}`];
  const global = i.v6!.addrs;
  out.push(global.length ? '  Global unicast address(es):' : '  No global unicast address is configured');
  for (const a of global) out.push(`    ${a.ip}, subnet is ${network6(a.ip, a.len)}/${a.len}`);
  const g = ['FF02::1', ...(d.v6.routing ? ['FF02::2'] : []), ...(d.v6.ospf && i.v6!.area !== undefined ? ['FF02::5', 'FF02::6'] : []), ...new Set([ll, ...global.map((a) => a.ip)].map(solicitedNode))];
  out.push('  Joined group address(es):', ...g.map((x) => `    ${x}`), `  MTU is ${mtu6(i)} bytes`);
  if (d.v6.routing) out.push('  Hosts use stateless autoconfig for addresses.');
  return out.join('\n');
}

export type Filter6 = 'ospf' | 'static' | 'connected';
export function showV6Route(d: Device, f?: Filter6): string {
  const codes: Record<Filter6, string[]> = { ospf: ['O'], static: ['S'], connected: ['C'] };
  const r = routes6(d);
  const out = [`IPv6 Routing Table - default - ${r.length + 1} entries`, 'Codes: C - Connected, L - Local, S - Static, O - OSPF Intra'];
  for (const x of r) {
    if (f && !codes[f].includes(x.code)) continue;
    out.push(`${pad(x.code, 3)} ${x.net}/${x.len} [${x.ad}/${x.metric}]`);
    if (x.code === 'C') out.push(`     via ${x.ifname}, directly connected`);
    else if (x.code === 'L') out.push(`     via ${x.ifname}, receive`);
    else out.push(`     via ${x.via}${isLinkLocal(x.via!) ? `, ${x.ifname}` : ''}`);
  }
  if (!f) out.push('L   FF00::/8 [0/0]', '     via Null0, receive');
  return out.join('\n');
}

const NO_RID = '(mô phỏng) OSPFv3 chưa chạy: router không có địa chỉ IPv4 nào để lấy Router ID. Đặt bằng lệnh router-id.';
const title6 = (d: Device) => `            OSPFv3 ${d.v6.ospf!.pid} address-family ipv6 (router-id ${ospf6Rid(d)})`;

export function showOspf6Neighbor(d: Device): string {
  if (!d.v6.ospf) return '';
  if (!ospf6Rid(d)) return NO_RID;
  const n = ospf6Neighbors(d);
  if (!n.length) return '';
  const out = [title6(d), '', pad('Neighbor ID', 16) + pad('Pri', 5) + pad('State', 16) + pad('Dead Time', 11) + pad('Interface ID', 14) + 'Interface'];
  for (const { peer, iface, state } of n) {
    const r = ospf6Dr(d, iface);
    let st: string;
    if (r.role === 'P2P') st = `${state}/  -`;
    else if (peer.routerId === r.dr) st = `${state}/DR`;
    else if (peer.routerId === r.bdr) st = `${state}/BDR`;
    else st = r.role === 'DROTHER' ? '2WAY/DROTHER' : `${state}/DROTHER`;
    out.push(pad(peer.routerId, 16) + pad(r.role === 'P2P' ? 0 : peer.priority ?? 1, 5) + pad(st, 16) + pad('00:00:34', 11) + pad(4, 14) + iface.name);
  }
  return out.join('\n');
}

const state6 = (d: Device, i: Iface) => (isUp(d, i) ? ospf6Dr(d, i).role : 'DOWN');

export function showOspf6Brief(d: Device): string {
  if (!d.v6.ospf) return '';
  if (!ospf6Rid(d)) return NO_RID;
  const out = [pad('Interface', 11) + pad('PID', 6) + pad('Area', 16) + pad('Intf ID', 11) + pad('Cost', 6) + pad('State', 8) + 'Nbrs F/C'];
  for (const i of ospf6Ifaces(d)) {
    const n = ospf6Neighbors(d).filter((x) => x.iface === i);
    out.push(pad(shortName(i.name), 11) + pad(d.v6.ospf.pid, 6) + pad(i.v6!.area!, 16) + pad(d.ifaces.indexOf(i) + 2, 11) + pad(ospf6Cost(d, i), 6) + pad(state6(d, i), 8) + `${n.filter((x) => x.state === 'FULL').length}/${n.length}`);
  }
  return out.join('\n');
}

export function showOspf6Interface(d: Device, i: Iface): string {
  const st = ifStatus(d, i);
  const head = `${i.name} is ${st.status}, line protocol is ${st.proto}`;
  if (!d.v6.ospf || i.v6?.area === undefined || !v6On(i)) return `${head}\n  OSPFv3 not enabled on this interface`;
  if (!ospf6Rid(d)) return `${head}\n  ${NO_RID}`;
  const role = state6(d, i);
  const n = ospf6Neighbors(d).filter((x) => x.iface === i);
  const out = [
    head, `  Link Local Address ${linkLocalOf(d, i)}, Interface ID ${d.ifaces.indexOf(i) + 2}`,
    `  Area ${i.v6.area}, Process ID ${d.v6.ospf.pid}, Instance ID 0, Router ID ${ospf6Rid(d)}`,
    `  Network Type ${role === 'LOOP' ? 'LOOPBACK' : i.v6.net === 'point-to-point' ? 'POINT_TO_POINT' : 'BROADCAST'}, Cost: ${ospf6Cost(d, i)}`,
  ];
  if (role === 'LOOP') return out.join('\n');
  out.push(`  Transmit Delay is 1 sec, State ${role === 'P2P' ? 'POINT_TO_POINT' : role}${role === 'P2P' ? '' : `, Priority ${i.v6.pri ?? 1}`}`);
  out.push(`  Timer intervals configured, Hello ${hello6(i)}, Dead ${dead6(i)}, Wait ${dead6(i)}, Retransmit 5`);
  if (ospf6Passive(d, i.name)) out.push('    No Hellos (Passive interface)');
  out.push(`  Neighbor Count is ${n.length}, Adjacent neighbor count is ${n.filter((x) => x.state === 'FULL').length}`);
  return out.join('\n');
}

export function showOspf6General(d: Device): string {
  const o = d.v6.ospf;
  if (!o) return '';
  const rid = ospf6Rid(d);
  if (!rid) return NO_RID;
  const on = ospf6Ifaces(d);
  const areas = [...new Set(on.map((i) => i.v6!.area!))].sort((a, b) => a - b);
  const out = [` ${o.style === 'af' ? `OSPFv3 ${o.pid} address-family ipv6` : `Routing Process "ospfv3 ${o.pid}"`} with ID ${rid}`, ` Reference bandwidth unit is ${o.refBw} mbps`, ` Number of areas in this router is ${areas.length}. ${areas.length} normal 0 stub 0 nssa`];
  for (const a of areas) out.push(`    Area ${a === 0 ? 'BACKBONE(0)' : a}`, `        Number of interfaces in this area is ${on.filter((i) => i.v6!.area === a).length}`);
  return out.join('\n');
}

export function showV6Protocols(d: Device): string {
  const out = ['IPv6 Routing Protocol is "connected"', 'IPv6 Routing Protocol is "ND"'];
  if (d.v6.routes.length) out.push('IPv6 Routing Protocol is "static"');
  const o = d.v6.ospf;
  if (o) {
    out.push(`IPv6 Routing Protocol is "ospf ${o.pid}"`, `  Router ID ${ospf6Rid(d) ?? '0.0.0.0'}`);
    for (const a of [...new Set(ospf6Ifaces(d).map((i) => i.v6!.area!))].sort((x, y) => x - y)) {
      out.push(`  Interfaces (Area ${a}):`, ...ospf6Ifaces(d).filter((i) => i.v6!.area === a).map((i) => `    ${i.name}`));
    }
  }
  return out.join('\n');
}

/* ---------- Cấu hình đang chạy ---------- */

export function v6IfaceRunning(d: Device, i: Iface): string[] {
  const v = i.v6;
  if (!v) return [];
  const o = d.v6.ospf;
  const af = o?.style === 'af';
  const k = af ? 'ospfv3' : 'ipv6 ospf';
  const L: string[] = [];
  if (v.ll) L.push(` ipv6 address ${v.ll} link-local`);
  for (const a of v.addrs) L.push(` ipv6 address ${a.eui ? `${network6(a.ip, a.len)}/${a.len} eui-64` : `${a.ip}/${a.len}`}`);
  if (v.enabled) L.push(' ipv6 enable');
  if (v.mtu) L.push(` ipv6 mtu ${v.mtu}`);
  if (v.net) L.push(` ${k} network ${v.net}`);
  if (v.pri !== undefined) L.push(` ${k} priority ${v.pri}`);
  if (v.cost !== undefined) L.push(` ${k} cost ${v.cost}`);
  if (v.hello !== undefined) L.push(` ${k} hello-interval ${v.hello}`);
  if (v.dead !== undefined) L.push(` ${k} dead-interval ${v.dead}`);
  if (v.area !== undefined && o) L.push(af ? ` ospfv3 ${o.pid} ipv6 area ${v.area}` : ` ipv6 ospf ${o.pid} area ${v.area}`);
  return L;
}

export function v6RouterRunning(d: Device): string[] {
  const o = d.v6.ospf;
  if (!o) return [];
  const af = o.style === 'af';
  const sub = af ? '  ' : ' ';
  const L = [af ? `router ospfv3 ${o.pid}` : `ipv6 router ospf ${o.pid}`];
  if (o.rid) L.push(` router-id ${o.rid}`);
  if (o.refBw !== 100) L.push(` auto-cost reference-bandwidth ${o.refBw}`);
  if (af) L.push(' !', ' address-family ipv6 unicast');
  if (o.passiveDefault) L.push(`${sub}passive-interface default`);
  for (const p of o.passive) L.push(`${sub}passive-interface ${p}`);
  for (const p of o.nonPassive) L.push(`${sub}no passive-interface ${p}`);
  if (af) L.push(' exit-address-family');
  return [...L, '!'];
}

export function v6RoutesRunning(d: Device): string[] {
  return d.v6.routes.map((r) => `ipv6 route ${r.net}/${r.len} ${r.ifname ? `${r.ifname} ` : ''}${r.next}${r.ad !== 1 ? ` ${r.ad}` : ''}`);
}

export type { Prefix6 };
