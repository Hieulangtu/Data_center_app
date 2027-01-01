import { findIface, isSub, opTrunk, shortName } from '../cli/device.ts';
import type { Device, Iface, OspfPeer } from '../cli/device.ts';
import { errDisabled, portNum, portfastOn, stpPrio } from '../cli/extra.ts';
import type { StpPort, StpView } from '../cli/extra.ts';
import { inSubnet, ipToInt, maskToPrefix, networkOf, prefixToMask } from '../cli/net.ts';
import { ifMac, macFor } from '../cli/netview.ts';
import type { ArpEntry, MacEntry, OspfDbArea } from '../cli/netview.ts';
import { computeRoutes, expandVlans, ifStatus, ospfCost, ospfDr, ospfIfArea, ospfPassive, ospfRid } from '../cli/show.ts';
import type { Route } from '../cli/show.ts';
import { nameOf } from './model.ts';
import type { Cable, NetNode, NetState } from './model.ts';

/* Tính trạng thái của cả mạng từ cấu hình và cáp, theo đúng thứ tự phụ thuộc:
   cáp và cổng -> err-disabled -> trunk -> STP -> miền quảng bá -> láng giềng OSPF -> SPF -> bảng định tuyến.
   Mọi thứ hội tụ ngay, không có thời gian chờ như thiết bị thật. */

export interface Learn { arp: Record<string, ArpEntry[]>; macs: Record<string, MacEntry[]> }
export const noLearn = (): Learn => ({ arp: {}, macs: {} });

export interface Peer { node: string; port: string; cable: Cable }
export interface Net { state: NetState; nodes: Map<string, NetNode>; peers: Map<string, Peer>; learn: Learn }

export const pk = (node: string, port: string) => `${node}|${port}`;
export const physOf = (ifname: string) => ifname.split('.')[0]!;
export const label = (net: Net, id: string) => { const x = net.nodes.get(id); return x ? nameOf(x) : id; };

/** Cổng này có đang sáng đèn không (cáp cắm, hai đầu đều bật, không err-disabled). */
export function portUp(net: Net, node: string, port: string): boolean {
  const x = net.nodes.get(node);
  if (!x) return false;
  if (x.dev) { const i = findIface(x.dev, port); return !!i && !i.shutdown && i.link; }
  const p = net.peers.get(pk(node, port));
  if (!p) return false;
  const y = net.nodes.get(p.node)!;
  return y.host ? true : portUp(net, p.node, p.port);
}

/* ---------- VLAN trên cổng switch ---------- */

export type Tag = number | null;
export type Why = 'tag-on-access' | 'vlan-missing' | 'not-allowed' | 'other-vlan' | 'blocked' | 'inconsistent';
const allowed = (i: Iface, v: number) => i.trunkVlans === 'all' || expandVlans(i.trunkVlans).includes(v);
const stpState = (d: Device, port: string, v: number) => d.world.net?.stp[v]?.ports.find((p) => p.name === port)?.sts ?? 'FWD';
const stpWhy = (d: Device, port: string, v: number): Why | null => { const s = stpState(d, port, v); return s === 'BLK' ? 'blocked' : s === 'BKN*' ? 'inconsistent' : null; };

/** Khung đi vào cổng switch: thuộc VLAN nào, hoặc vì sao bị bỏ. */
export function ingress(d: Device, i: Iface, tag: Tag): { v: number; why?: Why } {
  const trunk = opTrunk(i);
  const v = trunk ? tag ?? i.nativeVlan : i.vlan;
  if (!trunk && tag !== null && tag !== i.vlan) return { v: tag, why: 'tag-on-access' };
  if (trunk && !allowed(i, v)) return { v, why: 'not-allowed' };
  if (!d.vlans.some((x) => x.id === v)) return { v, why: 'vlan-missing' };
  const w = stpWhy(d, i.name, v);
  return w ? { v, why: w } : { v };
}
/** Khung của VLAN v đi ra cổng này: mang thẻ gì, hoặc vì sao không ra được. */
export function egress(d: Device, i: Iface, v: number): { tag: Tag; why?: Why } {
  if (!d.vlans.some((x) => x.id === v)) return { tag: null, why: 'vlan-missing' };
  if (!opTrunk(i)) { if (i.vlan !== v) return { tag: null, why: 'other-vlan' }; } else if (!allowed(i, v)) return { tag: v, why: 'not-allowed' };
  const w = stpWhy(d, i.name, v);
  const tag = opTrunk(i) && v !== i.nativeVlan ? v : null;
  return w ? { tag, why: w } : { tag };
}

/** Giao diện lớp 3 của router nhận khung có thẻ này. */
export function routerIface(d: Device, port: string, tag: Tag): Iface | undefined {
  const subs = d.ifaces.filter((i) => isSub(i) && physOf(i.name) === port && !i.shutdown);
  if (tag !== null) return subs.find((i) => i.dot1q === tag);
  return subs.find((i) => i.dot1qNative) ?? findIface(d, port);
}

/* ---------- Lan khung trong miền quảng bá ---------- */

export interface Point {
  node: string; port: string; tag: Tag; cable: string;
  /** Chỉ số điểm trước đó, -1 là từ nơi gửi */
  prev: number;
  vlan?: number;
  /** Giao diện lớp 3 nhận được khung (máy: eth0, router: cổng hoặc cổng con, switch: VlanN) */
  l3?: string;
}

/** Lan một khung quảng bá từ giao diện lớp 3 và trả về mọi điểm nhận được. Khung đơn hướng đi cùng nhánh cây này. */
export function flood(net: Net, node: string, iface: string): Point[] {
  const pts: Point[] = [];
  const seen = new Set<string>();
  const emit = (from: string, port: string, tag: Tag, prev: number) => {
    const p = net.peers.get(pk(from, port));
    if (p && portUp(net, from, port) && portUp(net, p.node, p.port)) pts.push({ node: p.node, port: p.port, tag, cable: p.cable.id, prev });
  };
  const fan = (id: string, d: Device, v: number, inPort: string | null, prev: number) => {
    for (const i of d.ifaces) {
      if (i.name === inPort || !/Ethernet/.test(i.name) || i.shutdown || !i.link) continue;
      const e = egress(d, i, v);
      if (!e.why) emit(id, i.name, e.tag, prev);
    }
  };
  const x = net.nodes.get(node);
  if (!x) return pts;
  if (x.host) emit(node, 'eth0', null, -1);
  else if (x.kind === 'router') { const i = findIface(x.dev!, iface); emit(node, physOf(iface), i?.dot1q && !i.dot1qNative ? i.dot1q : null, -1); }
  else { const v = Number(iface.slice(4)); seen.add(`${node}|${v}`); fan(node, x.dev!, v, null, -1); }
  for (let k = 0; k < pts.length; k++) {
    const p = pts[k]!;
    const y = net.nodes.get(p.node)!;
    if (y.host) { if (p.tag === null) p.l3 = 'eth0'; continue; }
    const d = y.dev!;
    if (y.kind === 'router') { const i = routerIface(d, p.port, p.tag); if (i && ifStatus(d, i).proto === 'up') p.l3 = i.name; continue; }
    const g = ingress(d, findIface(d, p.port)!, p.tag);
    if (g.why) continue;
    p.vlan = g.v;
    const key = `${p.node}|${g.v}`;
    if (seen.has(key)) continue;
    seen.add(key);
    const svi = findIface(d, `Vlan${g.v}`);
    if (svi && ifStatus(d, svi).proto === 'up') p.l3 = svi.name;
    fan(p.node, d, g.v, p.port, k);
  }
  return pts;
}

/* ---------- STP ---------- */

interface Edge { a: string; ap: string; b: string; bp: string; cost: number }
const key = (d: Device, n: number, v: number) => `${String(stpPrio(d, v) + v).padStart(6, '0')}${macFor(n, 0)}`;

function computeStp(net: Net) {
  const sws = [...net.nodes.values()].filter((x) => x.kind === 'switch');
  const vlans = new Set(sws.flatMap((x) => x.dev!.vlans.map((v) => v.id)));
  const links = net.state.cables.filter((c) => net.nodes.get(c.a)?.kind === 'switch' && net.nodes.get(c.b)?.kind === 'switch' && portUp(net, c.a, c.ap) && portUp(net, c.b, c.bp));
  const carry = (i: Iface, v: number) => (opTrunk(i) ? allowed(i, v) : i.vlan === v);
  for (const v of vlans) {
    const on = sws.filter((x) => x.dev!.vlans.some((q) => q.id === v));
    const broken = new Map<string, string>();
    const edges: Edge[] = [];
    for (const c of links) {
      const A = on.find((x) => x.id === c.a), B = on.find((x) => x.id === c.b);
      const ia = findIface(net.nodes.get(c.a)!.dev!, c.ap)!, ib = findIface(net.nodes.get(c.b)!.dev!, c.bp)!;
      const ta = opTrunk(ia), tb = opTrunk(ib);
      // Hai đầu trunk khác native VLAN: PVST+ chặn cả hai VLAN đó trên đường nối
      if (ta && tb && ia.nativeVlan !== ib.nativeVlan && (v === ia.nativeVlan || v === ib.nativeVlan)) { broken.set(pk(c.a, c.ap), 'PVID_Inc'); broken.set(pk(c.b, c.bp), 'PVID_Inc'); continue; }
      // Một đầu trunk, một đầu access: đầu access nhận BPDU có thẻ nên bị chặn
      if (ta !== tb) {
        const [acc, tr, at] = ta ? [ib, ia, pk(c.b, c.bp)] : [ia, ib, pk(c.a, c.ap)];
        if (acc.vlan === v && !(acc.vlan === 1 && tr.nativeVlan === 1)) { broken.set(at, 'TYPE_Inc'); continue; }
      }
      if (A && B && carry(ia, v) && carry(ib, v)) edges.push({ a: c.a, ap: c.ap, b: c.b, bp: c.bp, cost: c.ap.startsWith('Gig') && c.bp.startsWith('Gig') ? 4 : 19 });
    }
    const K = new Map(on.map((x) => [x.id, key(x.dev!, x.n, v)]));
    const root = new Map(on.map((x) => [x.id, x.id]));
    const dist = new Map(on.map((x) => [x.id, 0]));
    // Lan root tốt nhất, rồi tính chi phí tới root
    for (let r = 0; r < on.length; r++) for (const e of edges) for (const [p, q] of [[e.a, e.b], [e.b, e.a]] as const) if (K.get(root.get(p)!)! < K.get(root.get(q)!)!) root.set(q, root.get(p)!);
    for (const x of on) dist.set(x.id, root.get(x.id) === x.id ? 0 : Infinity);
    for (let r = 0; r < on.length; r++) for (const e of edges) for (const [p, q] of [[e.a, e.b], [e.b, e.a]] as const) if (dist.get(p)! + e.cost < dist.get(q)!) dist.set(q, dist.get(p)! + e.cost);
    for (const x of on) {
      const d = x.dev!;
      const mine = edges.flatMap((e) => (e.a === x.id ? [{ port: e.ap, peer: e.b, pport: e.bp, cost: e.cost }] : []).concat(e.b === x.id ? [{ port: e.bp, peer: e.a, pport: e.ap, cost: e.cost }] : []));
      const isRoot = root.get(x.id) === x.id;
      const rootLink = isRoot ? undefined : [...mine].sort((p, q) => (dist.get(p.peer)! + p.cost) - (dist.get(q.peer)! + q.cost) || K.get(p.peer)!.localeCompare(K.get(q.peer)!) || portNum(p.pport) - portNum(q.pport) || portNum(p.port) - portNum(q.port))[0];
      const ports: StpPort[] = [];
      for (const i of d.ifaces) {
        if (!/Ethernet/.test(i.name) || i.shutdown || !i.link || !carry(i, v)) continue;
        const e = mine.find((m) => m.port === i.name);
        const base = { name: i.name, cost: e?.cost ?? (i.name.startsWith('Gig') ? 4 : 19), edge: portfastOn(d, i) && !e };
        const inc = broken.get(pk(x.id, i.name));
        if (inc) { ports.push({ ...base, role: 'Desg', sts: 'BKN*', why: inc }); continue; }
        if (!e || isRoot) { ports.push({ ...base, role: 'Desg', sts: 'FWD' }); continue; }
        if (rootLink?.port === i.name) { ports.push({ ...base, role: 'Root', sts: 'FWD' }); continue; }
        const win = dist.get(x.id)! - dist.get(e.peer)! || K.get(x.id)!.localeCompare(K.get(e.peer)!) || portNum(i.name) - portNum(e.pport);
        ports.push(win < 0 ? { ...base, role: 'Desg', sts: 'FWD' } : { ...base, role: 'Altn', sts: 'BLK' });
      }
      const R = net.nodes.get(root.get(x.id)!)!;
      const view: StpView = { vlan: v, isRoot, myPrio: stpPrio(d, v), ports, rootPrio: stpPrio(R.dev!, v), rootMac: macFor(R.n, 0), rootCost: dist.get(x.id)!, rootPort: rootLink?.port };
      d.world.net!.stp[v] = view;
      // Cho lệnh "root primary" biết priority của các switch khác trong cùng miền
      for (const y of on) if (y !== x && root.get(y.id) === root.get(x.id)) d.world.stpPeers.push({ ifname: '', mac: macFor(y.n, 0), priority: stpPrio(y.dev!, v), cost: 0, vlans: [v] });
    }
  }
}

/* ---------- OSPF ---------- */

interface OIf { node: string; i: Iface; area: number }
interface Hop { ifname: string; via: string }
interface Path { d: number; hops: Hop[] }
interface Adj { to: string; cost: number; hop: Hop; area: number }

const merge = (m: Map<string, Path>, k: string, p: Path): boolean => {
  const old = m.get(k);
  if (!old || p.d < old.d) { m.set(k, { d: p.d, hops: [...p.hops] }); return true; }
  if (p.d > old.d) return false;
  const extra = p.hops.filter((h) => !old.hops.some((q) => q.ifname === h.ifname && q.via === h.via));
  if (extra.length === 0) return false;
  old.hops.push(...extra);
  return true;
};
const pre = (net: string, mask: string) => `${net}/${maskToPrefix(mask)}`;

function computeOspf(net: Net) {
  const ifs: OIf[] = [];
  for (const x of net.nodes.values()) {
    if (x.kind !== 'router' || !x.dev!.ospf || ospfRid(x.dev!) === '0.0.0.0') continue;
    for (const i of x.dev!.ifaces) { const area = i.vrf ? undefined : ospfIfArea(x.dev!, i); if (area !== undefined && ifStatus(x.dev!, i).proto === 'up') ifs.push({ node: x.id, i, area }); }
  }
  const dev = (id: string) => net.nodes.get(id)!.dev!;
  const stub = (id: string, a: number) => dev(id).ospf!.stubAreas.includes(a);
  const pairs: { a: OIf; b: OIf; stuck: boolean; typeOk: boolean }[] = [];
  for (const a of ifs) {
    if (/^(Loopback|Tunnel)/.test(a.i.name) || ospfPassive(dev(a.node), a.i.name)) continue;
    const heard = flood(net, a.node, a.i.name);
    for (const b of ifs) {
      if (b.node === a.node || ospfPassive(dev(b.node), b.i.name) || !heard.some((p) => p.node === b.node && p.l3 === b.i.name)) continue;
      const h = (o: OIf) => o.i.ospfHello ?? 10;
      const dd = (o: OIf) => o.i.ospfDead ?? h(o) * 4;
      if (a.area !== b.area || h(a) !== h(b) || dd(a) !== dd(b) || stub(a.node, a.area) !== stub(b.node, b.area)) continue;
      if (a.i.mask !== b.i.mask || !inSubnet(b.i.ip!, a.i.ip!, a.i.mask!) || ospfRid(dev(a.node)) === ospfRid(dev(b.node))) continue;
      pairs.push({ a, b, stuck: (a.i.ipMtu ?? 1500) !== (b.i.ipMtu ?? 1500), typeOk: (a.i.ospfNet ?? 'broadcast') === (b.i.ospfNet ?? 'broadcast') });
    }
  }
  for (const p of pairs) {
    const peer: OspfPeer = { routerId: ospfRid(dev(p.b.node)), ifname: p.a.i.name, peerIp: p.b.i.ip!, area: p.a.area, advertises: [], priority: p.b.i.ospfPri ?? 1, hello: p.b.i.ospfHello ?? 10, dead: p.b.i.ospfDead ?? (p.b.i.ospfHello ?? 10) * 4, stub: stub(p.b.node, p.b.area), stuck: p.stuck };
    dev(p.a.node).world.ospfPeers.push(peer);
  }
  // Cạnh cho SPF: phải trao đổi được cơ sở dữ liệu, hai đầu cùng kiểu mạng, và đoạn broadcast phải có DR
  const adj = new Map<string, Adj[]>();
  for (const p of pairs) {
    if (p.stuck || !p.typeOk) continue;
    if (p.a.i.ospfNet !== 'point-to-point' && !ospfDr(dev(p.a.node), p.a.i).dr) continue;
    const list = adj.get(p.a.node) ?? [];
    list.push({ to: p.b.node, cost: ospfCost(dev(p.a.node), p.a.i), hop: { ifname: p.a.i.name, via: p.b.i.ip! }, area: p.a.area });
    adj.set(p.a.node, list);
  }
  const routers = [...new Set(ifs.map((o) => o.node))];
  const areasOf = (id: string) => [...new Set(ifs.filter((o) => o.node === id).map((o) => o.area))].sort((a, b) => a - b);
  const isAbr = (id: string) => { const a = areasOf(id); return a.length > 1 && a.includes(0); };
  const spf = (src: string, area: number) => {
    const m = new Map<string, Path>([[src, { d: 0, hops: [] }]]);
    const q = [src];
    while (q.length) {
      const u = q.shift()!;
      const pu = m.get(u)!;
      for (const e of adj.get(u) ?? []) if (e.area === area && e.to !== src && merge(m, e.to, { d: pu.d + e.cost, hops: u === src ? [e.hop] : pu.hops }) && !q.includes(e.to)) q.push(e.to);
    }
    return m;
  };
  /* Đường mặc định của ASBR được tìm qua một "mạng giả" asbr:<id> để đi xuyên vùng giống mạng thường */
  const asbrs = routers.filter((id) => dev(id).ospf!.defaultOriginate && computeRoutes(dev(id)).some((r) => r.net === '0.0.0.0' && r.mask === '0.0.0.0' && !r.code.startsWith('O')));
  const nets = (id: string, area: number): [string, number][] => [
    ...ifs.filter((o) => o.node === id && o.area === area).map((o): [string, number] => (o.i.name.startsWith('Loopback') && o.i.ospfNet !== 'point-to-point' ? [`${o.i.ip}/32`, 1] : [pre(networkOf(o.i.ip!, o.i.mask!), o.i.mask!), o.i.name.startsWith('Loopback') ? 1 : ospfCost(dev(id), o.i)])),
    ...(asbrs.includes(id) ? [[`asbr:${id}`, 0] as [string, number]] : []),
  ];
  const trees = new Map<string, Map<number, Map<string, Path>>>();
  const intra = new Map<string, Map<number, Map<string, Path>>>();
  for (const r of routers) {
    trees.set(r, new Map()); intra.set(r, new Map());
    for (const a of areasOf(r)) {
      const t = spf(r, a);
      const m = new Map<string, Path>();
      for (const [id, p] of t) for (const [n, c] of nets(id, a)) merge(m, n, { d: p.d + c, hops: p.hops });
      trees.get(r)!.set(a, t); intra.get(r)!.set(a, m);
    }
  }
  const allIntra = (r: string, skip?: number) => { const m = new Map<string, Path>(); for (const [a, t] of intra.get(r)!) if (a !== skip) for (const [n, p] of t) merge(m, n, p); return m; };
  const inter = new Map<string, Map<string, Path>>(routers.map((r) => [r, new Map()]));
  const abrs = routers.filter(isAbr);
  const sums = new Map<number, Map<string, { net: string; adv: string }>>();
  const learn = (r: string, area: number, from: (b: string) => Map<string, Path>) => {
    const own = allIntra(r);
    for (const b of abrs) {
      const to = b === r ? undefined : trees.get(r)!.get(area)?.get(b);
      if (!to) continue;
      for (const [n, p] of from(b)) {
        if (!n.startsWith('asbr:')) { const s = sums.get(area) ?? new Map(); s.set(n + b, { net: n.split('/')[0]!, adv: ospfRid(dev(b)) }); sums.set(area, s); }
        if (!own.has(n)) merge(inter.get(r)!, n, { d: to.d + p.d, hops: to.hops });
      }
    }
  };
  for (const r of routers) if (areasOf(r).includes(0)) learn(r, 0, (b) => allIntra(b, 0));
  for (const r of routers) if (!isAbr(r)) for (const a of areasOf(r)) if (a !== 0) learn(r, a, (b) => {
    const m = allIntra(b, a);
    const own = allIntra(b);
    for (const [n, p] of inter.get(b)!) if (!own.has(n)) merge(m, n, p);
    return m;
  });
  for (const r of routers) {
    const out: Route[] = [];
    const best = allIntra(r);
    const put = (code: Route['code'], n: string, p: Path, metric: number) => {
      const [ip, len] = n.split('/');
      for (const h of p.hops.slice(0, 4)) out.push({ code, net: ip!, mask: prefixToMask(Number(len)), via: h.via, ifname: h.ifname, ad: 110, metric });
    };
    for (const [n, p] of best) if (!n.startsWith('asbr:')) put('O', n, p, p.d);
    for (const [n, p] of inter.get(r)!) if (!n.startsWith('asbr:')) put('O IA', n, p, p.d);
    const areas = areasOf(r);
    if (!isAbr(r) && areas.length === 1 && stub(r, areas[0]!)) {
      const m = new Map<string, Path>();
      for (const b of abrs) { const t = trees.get(r)!.get(areas[0]!)!.get(b); if (t) merge(m, 'x', { d: t.d + 1, hops: t.hops }); }
      const p = m.get('x');
      if (p) put('O IA', '0.0.0.0/0', p, p.d);
    } else if (!asbrs.includes(r)) {
      const m = new Map<string, Path>();
      for (const t of asbrs) { const p = best.get(`asbr:${t}`) ?? inter.get(r)!.get(`asbr:${t}`); if (p) merge(m, 'x', p); }
      const p = m.get('x');
      if (p) put('O E2', '0.0.0.0/0', p, 1);
    }
    const d = dev(r);
    d.world.net!.ospf = out;
    d.world.net!.db = areas.map((area): OspfDbArea => {
      const ids = [...trees.get(r)!.get(area)!.keys()];
      const segs = new Map<string, { ip: string; adv: string }>();
      for (const o of ifs) {
        if (!ids.includes(o.node) || o.area !== area || o.i.ospfNet === 'point-to-point') continue;
        const dr = ospfDr(dev(o.node), o.i);
        if (dr.role === 'DR' && dr.bdr) segs.set(o.i.ip!, { ip: o.i.ip!, adv: dr.dr });
      }
      return { area, routers: ids.map((id) => ({ rid: ospfRid(dev(id)), links: nets(id, area).filter(([n]) => !n.startsWith('asbr:')).length + (adj.get(id) ?? []).filter((e) => e.area === area && findIface(dev(id), e.hop.ifname)?.ospfNet === 'point-to-point').length })).sort((p, q) => ipToInt(p.rid)! - ipToInt(q.rid)!), nets: [...segs.values()], summaries: [...(sums.get(area)?.values() ?? [])].filter((s) => ids.some((id) => ospfRid(dev(id)) === s.adv)) };
    });
  }
}

/* ---------- Dựng ---------- */

export function build(state: NetState, learn: Learn = noLearn()): Net {
  const nodes = new Map(state.nodes.map((x) => [x.id, x.dev ? { ...x, dev: structuredClone(x.dev) } : x]));
  const peers = new Map<string, Peer>();
  for (const c of state.cables) {
    if (!nodes.has(c.a) || !nodes.has(c.b)) continue;
    peers.set(pk(c.a, c.ap), { node: c.b, port: c.bp, cable: c });
    peers.set(pk(c.b, c.bp), { node: c.a, port: c.ap, cable: c });
  }
  const net: Net = { state, nodes, peers, learn };
  const list = [...nodes.values()];
  for (const x of list) {
    if (!x.dev) continue;
    Object.assign(x.dev.world, { hosts: [], ospfPeers: [], stpPeers: [], bpduPorts: [], drSnapshot: undefined });
    x.dev.world.net = { n: x.n, ospf: [], db: [], stp: {}, cdp: [], arp: learn.arp[x.id] ?? [], macs: learn.macs[x.id] ?? [] };
    for (const i of x.dev.ifaces) {
      if (!/Ethernet/.test(i.name) || isSub(i)) continue;
      const p = peers.get(pk(x.id, i.name));
      const y = p && nodes.get(p.node);
      const far = y?.dev && findIface(y.dev, p!.port);
      i.link = !!p && (!!y?.host || (!!far && !far.shutdown));
      i.peerTrunk = x.kind === 'switch' && y?.kind === 'switch' && far?.swMode === 'trunk';
      if (x.kind === 'switch' && y?.kind === 'switch' && i.link && !i.shutdown) x.dev.world.bpduPorts.push(i.name);
    }
  }
  // BPDU guard: cổng bị tắt thì đầu kia cũng mất đèn. Xét hết rồi mới tắt, vì hai đầu có thể cùng bị.
  const err = list.flatMap((x) => (x.kind === 'switch' ? x.dev!.ifaces.filter((i) => errDisabled(x.dev!, i)).map((i) => ({ x, i })) : []));
  for (const { x, i } of err) {
    i.link = false;
    const p = peers.get(pk(x.id, i.name))!;
    const far = nodes.get(p.node)!.dev && findIface(nodes.get(p.node)!.dev!, p.port);
    if (far) far.link = false;
  }
  for (const x of list) {
    if (!x.dev) continue;
    for (const i of x.dev.ifaces) {
      const p = peers.get(pk(x.id, i.name));
      const y = p && nodes.get(p.node);
      if (!y?.dev || i.shutdown || !i.link) continue;
      const ip = (y.kind === 'router' ? findIface(y.dev, p!.port)?.ip : undefined) ?? y.dev.ifaces.find((q) => q.ip && ifStatus(y.dev!, q).proto === 'up')?.ip;
      x.dev.world.net!.cdp.push({ dev: y.dev.hostname, platform: y.kind === 'router' ? 'CISCO2911' : 'WS-C2960', cap: y.kind === 'router' ? 'R' : 'S', local: i.name, port: p!.port, ip });
    }
  }
  computeStp(net);
  computeOspf(net);
  return net;
}

export function macOfIf(net: Net, node: string, ifname: string): string {
  const x = net.nodes.get(node)!;
  return x.dev ? (x.kind === 'switch' ? macFor(x.n, 0) : ifMac(x.dev, ifname)) : macFor(x.n, 1);
}
export const isErrDisabled = (net: Net, node: string, port: string) => { const d = net.nodes.get(node)?.dev; const i = d && findIface(d, port); return !!d && !!i && d.kind === 'switch' && !i.shutdown && errDisabled(d, i); };

/** Đèn của một đầu cáp để vẽ: xanh, hổ phách (STP chặn ở VLAN nào đó) hoặc tắt. */
export function lamp(net: Net, node: string, port: string): { on: 'up' | 'block' | 'down'; text: string } {
  const x = net.nodes.get(node)!;
  const nm = `${nameOf(x)} ${x.host ? '' : shortName(port)}`.trim();
  const i = x.dev && findIface(x.dev, port);
  if (i?.shutdown) return { on: 'down', text: `${nm}: đang shutdown` };
  if (isErrDisabled(net, node, port)) return { on: 'down', text: `${nm}: err-disabled do BPDU guard` };
  if (!portUp(net, node, port)) return { on: 'down', text: `${nm}: mất tín hiệu, xem đầu kia` };
  if (x.kind === 'switch') {
    const bad = Object.values(x.dev!.world.net!.stp).filter((s) => s.ports.some((p) => p.name === port && p.sts !== 'FWD')).map((s) => s.vlan);
    if (bad.length) return { on: 'block', text: `${nm}: STP chặn VLAN ${bad.join(', ')}` };
  }
  return { on: 'up', text: `${nm}: đang chạy` };
}
