import type { BgpNeighbor, BgpPeer, Device, HsrpGroup, HsrpPeer, Iface } from './device.ts';
import { findIface, opTrunk, shortName } from './device.ts';
import { macFor } from './netview.ts';
import { inSubnet, intToIp, ipToInt, matchesWildcard, maskToPrefix, networkOf, prefixToMask } from './net.ts';
import type { Route } from './show.ts';
import { computeRoutes, ifStatus } from './show.ts';

const pad = (s: string | number, n: number) => { const t = String(s); return t.length >= n ? t + ' ' : t + ' '.repeat(n - t.length); };
const upIface = (d: Device, i: Iface) => ifStatus(d, i).proto === 'up';

/* ===================================================================== */
/* HSRP                                                                   */
/* ===================================================================== */

export type HsrpStateName = 'Init' | 'Active' | 'Standby';
export interface HsrpInfo { state: HsrpStateName; active: string; standby: string; peer?: HsrpPeer; problem?: 'vip' | 'version' }

export function hsrpPeerFor(d: Device, i: Iface, g: HsrpGroup): HsrpPeer | undefined {
  return d.world.hsrpPeers.find((p) => p.ifname === i.name && p.group === g.group);
}

/** Trạng thái HSRP của một nhóm. Chưa bật preempt thì router đã là Active sẽ không bị chiếm vai dù priority thấp hơn. */
export function hsrpInfo(d: Device, i: Iface, g: HsrpGroup): HsrpInfo {
  if (!i.ip || !g.ip || !upIface(d, i)) return { state: 'Init', active: 'unknown', standby: 'unknown' };
  const peer = hsrpPeerFor(d, i, g);
  if (!peer) return { state: 'Active', active: 'local', standby: 'unknown' };
  if ((peer.version ?? 1) !== (i.hsrpVersion ?? 1)) return { state: 'Active', active: 'local', standby: 'unknown', problem: 'version' };
  if (peer.vip !== g.ip) return { state: 'Active', active: 'local', standby: 'unknown', peer, problem: 'vip' };
  const mine = ipToInt(i.ip) ?? 0;
  const theirs = ipToInt(peer.peerIp) ?? 0;
  const iWin = g.priority > peer.priority || (g.priority === peer.priority && mine > theirs);
  const active = peer.active ? g.preempt && iWin : iWin;
  return active
    ? { state: 'Active', active: 'local', standby: peer.peerIp, peer }
    : { state: 'Standby', active: peer.peerIp, standby: 'local', peer };
}

export function hsrpGroups(d: Device): { i: Iface; g: HsrpGroup }[] {
  const out: { i: Iface; g: HsrpGroup }[] = [];
  for (const i of d.ifaces) for (const g of i.hsrp ?? []) out.push({ i, g });
  return out;
}

/** Router đang là Active của địa chỉ ảo này thì trả lời ping. */
export function hsrpOwnsVip(d: Device, ip: string): boolean {
  return hsrpGroups(d).some(({ i, g }) => g.ip === ip && hsrpInfo(d, i, g).state === 'Active');
}

const vmac = (g: number, v: 1 | 2) => (v === 2 ? `0000.0c9f.f${g.toString(16).padStart(3, '0')}` : `0000.0c07.ac${g.toString(16).padStart(2, '0')}`);

export function showStandbyBrief(d: Device): string {
  const rows = hsrpGroups(d);
  if (rows.length === 0) return '';
  const L = ['                     P indicates configured to preempt.', '                     |', 'Interface   Grp  Pri P State   Active          Standby         Virtual IP'];
  for (const { i, g } of rows) {
    const h = hsrpInfo(d, i, g);
    L.push(`${pad(shortName(i.name), 12)}${pad(g.group, 5)}${String(g.priority).padStart(3)} ${g.preempt ? 'P' : ' '} ${pad(h.state, 8)}${pad(h.active, 16)}${pad(h.standby, 16)}${g.ip ?? 'unknown'}`);
  }
  return L.join('\n');
}

export function showStandby(d: Device): string {
  const rows = hsrpGroups(d);
  if (rows.length === 0) return '';
  const out: string[] = [];
  for (const { i, g } of rows) {
    const h = hsrpInfo(d, i, g);
    const v = i.hsrpVersion ?? 1;
    const L = [`${i.name} - Group ${g.group}${v === 2 ? ' (version 2)' : ''}`, `  State is ${h.state}`, '    2 state changes, last state change 00:03:21'];
    L.push(`  Virtual IP address is ${g.ip ?? 'unknown'}`);
    if (h.state === 'Active') L.push(`  Active virtual MAC address is ${vmac(g.group, v)}`);
    L.push(`    Local virtual MAC address is ${vmac(g.group, v)} (v${v} default)`);
    L.push('  Hello time 3 sec, hold time 10 sec');
    L.push(`  Preemption ${g.preempt ? 'enabled' : 'disabled'}`);
    L.push(`  Active router is ${h.active === 'local' ? 'local' : h.active + ', priority ' + (h.peer?.priority ?? 100) + ' (expires in 9 sec)'}`);
    L.push(`  Standby router is ${h.standby === 'local' ? 'local' : h.standby === 'unknown' ? 'unknown' : h.standby + ', priority ' + (h.peer?.priority ?? 100) + ' (expires in 9 sec)'}`);
    L.push(`  Priority ${g.priority} (configured ${g.priority})`);
    L.push(`  Group name is "hsrp-${shortName(i.name)}-${g.group}" (default)`);
    if (h.problem === 'vip') L.push(`  %HSRP: nhận hello của ${h.peer?.peerIp} với địa chỉ ảo khác (${h.peer?.vip}), hai router đều tự nhận là Active.`);
    out.push(L.join('\n'));
  }
  return out.join('\n');
}

/* ===================================================================== */
/* STP                                                                    */
/* ===================================================================== */

export const SELF_MAC = '0019.5500.0001';

export const portfastOn = (d: Device, i: Iface) => i.portfast ?? (d.stp.pfDefault && !opTrunk(i));
export const bpduguardOn = (d: Device, i: Iface) => i.bpduguard ?? (d.stp.bgDefault && portfastOn(d, i));
/** Cổng PortFast nhận BPDU mà có BPDU guard thì bị err-disabled. */
export const errDisabled = (d: Device, i: Iface) => d.world.bpduPorts.includes(i.name) && bpduguardOn(d, i);

const portCost = (name: string) => (name.startsWith('Gigabit') ? 4 : 19);
export const portNum = (name: string) => { const m = /(\d+)\/(\d+)$/.exec(name); if (!m) return 0; return name.startsWith('Gigabit') ? 24 + Number(m[2]) : Number(m[2]); };
const carries = (i: Iface, v: number) => opTrunk(i) ? (i.trunkVlans === 'all' || i.trunkVlans.split(',').some((part) => { const [a, b] = part.split('-').map(Number); return b === undefined ? a === v : v >= (a ?? 0) && v <= b; })) : i.vlan === v;
const bridgeKey = (prio: number, v: number, mac: string) => `${String(prio + v).padStart(6, '0')}${mac}`;

export interface StpPort { name: string; role: 'Root' | 'Desg' | 'Altn'; sts: 'FWD' | 'BLK' | 'BKN*'; why?: string; cost: number; edge: boolean }
export interface StpView { vlan: number; isRoot: boolean; rootPrio: number; rootMac: string; rootCost: number; rootPort?: string; myPrio: number; ports: StpPort[] }

export const stpPrio = (d: Device, v: number) => d.stp.prio[v] ?? 32768;

export function stpVlans(d: Device): number[] {
  return d.vlans.map((x) => x.id).filter((v) => d.ifaces.some((i) => !i.name.startsWith('Vlan') && i.link && !i.shutdown && !errDisabled(d, i) && carries(i, v))).sort((a, b) => a - b);
}

export function stpView(d: Device, v: number): StpView {
  const ready = d.world.net?.stp[v];
  if (ready) return ready;
  const usable = d.ifaces.filter((i) => !i.name.startsWith('Vlan') && i.link && !i.shutdown && !errDisabled(d, i) && carries(i, v));
  const peers = d.world.stpPeers.filter((p) => (!p.vlans || p.vlans.includes(v)) && usable.some((i) => i.name === p.ifname));
  const mine = bridgeKey(stpPrio(d, v), v, SELF_MAC);
  const best = [...peers].sort((a, b) => bridgeKey(a.priority, v, a.mac).localeCompare(bridgeKey(b.priority, v, b.mac)))[0];
  const iAmRoot = !best || mine < bridgeKey(best.priority, v, best.mac);
  const myCost = iAmRoot || !best ? 0 : portCost(best.ifname) + best.cost;
  const ports: StpPort[] = usable.map((i) => {
    const edge = portfastOn(d, i);
    const base = { name: i.name, cost: portCost(i.name), edge };
    if (iAmRoot) return { ...base, role: 'Desg', sts: 'FWD' };
    if (best && i.name === best.ifname) return { ...base, role: 'Root', sts: 'FWD' };
    const q = peers.find((p) => p.ifname === i.name);
    if (!q) return { ...base, role: 'Desg', sts: 'FWD' };
    const better = myCost < q.cost || (myCost === q.cost && mine < bridgeKey(q.priority, v, q.mac));
    return better ? { ...base, role: 'Desg', sts: 'FWD' } : { ...base, role: 'Altn', sts: 'BLK' };
  });
  return {
    vlan: v, isRoot: iAmRoot, myPrio: stpPrio(d, v), ports,
    rootPrio: iAmRoot || !best ? stpPrio(d, v) : best.priority, rootMac: iAmRoot || !best ? SELF_MAC : best.mac,
    rootCost: myCost, rootPort: iAmRoot || !best ? undefined : best.ifname,
  };
}

export function showSpanningTree(d: Device, only?: number): string {
  const self = d.world.net ? macFor(d.world.net.n, 0) : SELF_MAC;
  const vlans = only ? stpVlans(d).filter((v) => v === only) : stpVlans(d);
  if (vlans.length === 0) return only ? `No spanning tree instance exists for VLAN ${only}.` : 'No spanning tree instance exists.';
  const proto = d.stp.mode === 'rapid-pvst' ? 'rstp' : 'ieee';
  const blocks = vlans.map((v) => {
    const s = stpView(d, v);
    const L = [`VLAN${String(v).padStart(4, '0')}`, `  Spanning tree enabled protocol ${proto}`, `  Root ID    Priority    ${s.rootPrio + v}`, `             Address     ${s.rootMac}`];
    if (s.isRoot) L.push('             This bridge is the root');
    else L.push(`             Cost        ${s.rootCost}`, `             Port        ${portNum(s.rootPort!)} (${s.rootPort})`);
    L.push('             Hello Time   2 sec  Max Age 20 sec  Forward Delay 15 sec', '');
    L.push(`  Bridge ID  Priority    ${s.myPrio + v}  (priority ${s.myPrio} sys-id-ext ${v})`, `             Address     ${self}`, '             Hello Time   2 sec  Max Age 20 sec  Forward Delay 15 sec', '             Aging Time  300 sec', '');
    L.push('Interface           Role Sts Cost      Prio.Nbr Type', '------------------- ---- --- --------- -------- --------------------------------');
    for (const p of s.ports) L.push(`${pad(shortName(p.name), 20)}${pad(p.role, 5)}${pad(p.sts, 4)}${pad(p.cost, 10)}${pad('128.' + portNum(p.name), 9)}P2p${p.edge ? ' Edge' : ''}${p.why ? ' *' + p.why : ''}`);
    return L.join('\n');
  });
  return blocks.join('\n\n');
}

export function showSpanningTreeSummary(d: Device): string {
  const roots = stpVlans(d).filter((v) => stpView(d, v).isRoot).map((v) => `VLAN${String(v).padStart(4, '0')}`);
  return [
    `Switch is in ${d.stp.mode} mode`,
    `Root bridge for: ${roots.length ? roots.join(', ') : 'none'}`,
    `PortFast Default             is ${d.stp.pfDefault ? 'enabled' : 'disabled'}`,
    `PortFast BPDU Guard Default  is ${d.stp.bgDefault ? 'enabled' : 'disabled'}`,
  ].join('\n');
}

export function showInterfacesStatus(d: Device): string {
  const L = ['Port      Name               Status       Vlan       Duplex  Speed Type'];
  for (const i of d.ifaces) {
    if (i.name.startsWith('Vlan')) continue;
    const st = i.shutdown ? 'disabled' : errDisabled(d, i) ? 'err-disabled' : i.link ? 'connected' : 'notconnect';
    const vl = opTrunk(i) && i.link ? 'trunk' : String(i.vlan);
    L.push(`${pad(shortName(i.name), 10)}${pad((i.desc ?? '').slice(0, 18), 19)}${pad(st, 13)}${pad(vl, 11)}${pad(i.link ? 'a-full' : 'auto', 8)}${pad(i.link ? (i.name.startsWith('Gigabit') ? 'a-1000' : 'a-100') : 'auto', 6)}10/100BaseTX`);
  }
  return L.join('\n');
}

/* ===================================================================== */
/* NAT                                                                    */
/* ===================================================================== */

/** Kiểm tra một địa chỉ có được ACL cho phép (chỉ xét nguồn). Không khớp luật nào thì bị chặn ngầm. */
export function aclPermits(d: Device, name: string, ip: string): boolean {
  const acl = d.acls.find((a) => a.name === name);
  if (!acl) return false;
  for (const rule of acl.rules) {
    const t = rule.trim().split(/\s+/);
    const action = t[0];
    let k = 1;
    if (['ip', 'tcp', 'udp', 'icmp'].includes(t[k] ?? '')) k++;
    let hit = false;
    if (t[k] === 'any') hit = true;
    else if (t[k] === 'host') hit = t[k + 1] === ip;
    else if (t[k] && ipToInt(t[k]!) !== null) {
      const w = t[k + 1];
      hit = matchesWildcard(ip, t[k]!, w && ipToInt(w) !== null ? w : '0.0.0.0');
    }
    if (hit) return action === 'permit';
  }
  return false;
}

export interface NatEntry { pro: string; ig: string; il: string; ol: string; og: string }
export interface NatFlowResult { src: string; ok: boolean; why: string }
export interface NatEval { entries: NatEntry[]; flows: NatFlowResult[]; hits: number; misses: number }

const poolAddrs = (start: string, end: string): string[] => {
  const a = ipToInt(start), b = ipToInt(end);
  if (a === null || b === null || b < a || b - a > 512) return [];
  const out: string[] = [];
  for (let x = a; x <= b; x++) out.push(intToIp(x));
  return out;
};

export function natEval(d: Device): NatEval {
  const entries: NatEntry[] = [];
  const flows: NatFlowResult[] = [];
  let hits = 0, misses = 0;
  const hasInside = d.ifaces.some((i) => i.nat === 'inside' && i.ip);
  const hasOutside = d.ifaces.some((i) => i.nat === 'outside' && i.ip);
  if (hasInside && hasOutside) for (const s of d.nat.statics) entries.push({ pro: '---', ig: s.global, il: s.local, ol: '---', og: '---' });
  const rib = computeRoutes(d).filter((r) => r.code !== 'L');
  const assigned: Record<string, string> = {};
  const usedSingle: Record<string, string> = {};
  d.world.natFlows.forEach((f, idx) => {
    const fail = (why: string) => { misses++; flows.push({ src: f.src, ok: false, why }); };
    const inIf = d.ifaces.find((i) => i.nat === 'inside' && i.ip && i.mask && inSubnet(f.src, i.ip, i.mask) && upIface(d, i));
    if (!inIf) return fail('Giao diện hướng vào LAN chưa được đặt "ip nat inside".');
    const cands = rib.filter((r) => inSubnet(f.dst, r.net, r.mask)).sort((a, b) => maskToPrefix(b.mask) - maskToPrefix(a.mask) || a.ad - b.ad);
    const egress = cands[0]?.ifname ? findIface(d, cands[0].ifname) : undefined;
    if (!egress) return fail('Không có route ra tới đích.');
    if (egress.nat !== 'outside') return fail(`Giao diện ra ${egress.name} chưa được đặt "ip nat outside".`);
    const sport = 49152 + idx;
    const dport = f.port ?? 80;
    const mk = (ig: string, withPort: boolean) => entries.push({ pro: 'tcp', ig: withPort ? `${ig}:${sport}` : ig, il: `${f.src}:${sport}`, ol: `${f.dst}:${dport}`, og: `${f.dst}:${dport}` });
    const st = d.nat.statics.find((s) => s.local === f.src);
    if (st) { mk(st.global, false); hits++; flows.push({ src: f.src, ok: true, why: 'NAT tĩnh.' }); return; }
    const rule = d.nat.rules.find((r) => aclPermits(d, r.acl, f.src));
    if (!rule) {
      const any = d.nat.rules.length > 0;
      return fail(any ? 'ACL của luật NAT không cho phép địa chỉ nguồn này (kiểm tra wildcard mask).' : 'Chưa có luật NAT động nào.');
    }
    if (rule.iface) {
      const ifn = findIface(d, rule.iface);
      if (!ifn || ifn.name !== egress.name || !ifn.ip) return fail('Luật NAT trỏ vào giao diện không phải đường ra.');
      if (!rule.overload) {
        const owner = usedSingle[ifn.name];
        if (owner && owner !== f.src) return fail('Thiếu "overload": địa chỉ giao diện chỉ dịch được cho một máy.');
        usedSingle[ifn.name] = f.src;
        mk(ifn.ip, false); hits++; flows.push({ src: f.src, ok: true, why: 'Dịch 1:1 qua địa chỉ giao diện.' });
        return;
      }
      mk(ifn.ip, true); hits++; flows.push({ src: f.src, ok: true, why: 'PAT qua địa chỉ giao diện.' });
      return;
    }
    const pool = d.nat.pools.find((p) => p.name === rule.pool);
    if (!pool) return fail(`Pool "${rule.pool}" chưa được khai báo.`);
    const addrs = poolAddrs(pool.start, pool.end);
    if (rule.overload) { const ig = addrs[0]; if (!ig) return fail('Pool rỗng.'); mk(ig, true); hits++; flows.push({ src: f.src, ok: true, why: 'PAT qua pool.' }); return; }
    const key = `${pool.name}:${f.src}`;
    const taken = Object.values(assigned);
    const ig = assigned[key] ?? addrs.find((a) => !taken.includes(a) && !d.nat.statics.some((s) => s.global === a));
    if (!ig) return fail('Pool đã hết địa chỉ và luật không có "overload".');
    assigned[key] = ig;
    mk(ig, false); hits++; flows.push({ src: f.src, ok: true, why: 'Dịch động 1:1 qua pool.' });
  });
  return { entries, flows, hits, misses };
}

export function showNatTranslations(d: Device): string {
  const r = natEval(d);
  if (r.entries.length === 0) return '';
  const L = ['Pro Inside global         Inside local          Outside local         Outside global'];
  for (const e of r.entries) L.push(`${pad(e.pro, 4)}${pad(e.ig, 22)}${pad(e.il, 22)}${pad(e.ol, 22)}${e.og}`);
  return L.join('\n');
}

export function showNatStatistics(d: Device): string {
  const r = natEval(d);
  const statics = r.entries.filter((e) => e.pro === '---').length;
  const L = [`Total active translations: ${r.entries.length} (${statics} static, ${r.entries.length - statics} dynamic; ${r.entries.filter((e) => e.pro !== '---').length} extended)`, 'Outside interfaces:'];
  for (const i of d.ifaces.filter((x) => x.nat === 'outside')) L.push(`  ${i.name}`);
  L.push('Inside interfaces:');
  for (const i of d.ifaces.filter((x) => x.nat === 'inside')) L.push(`  ${i.name}`);
  L.push(`Hits: ${r.hits}  Misses: ${r.misses}`, 'Expired translations: 0', 'Dynamic mappings:');
  if (d.nat.rules.length) L.push('-- Inside Source');
  d.nat.rules.forEach((x, k) => L.push(`[Id: ${k + 1}] access-list ${x.acl} ${x.iface ? 'interface ' + x.iface : 'pool ' + x.pool}${x.overload ? ' refcount ' + r.hits : ''}`));
  return L.join('\n');
}

/* ===================================================================== */
/* DHCP                                                                   */
/* ===================================================================== */

export interface DhcpBinding { ip: string; id: string; pool: string; via: 'local' | 'relay' }
export interface DhcpFail { id: string; why: string }

const inExcluded = (d: Device, ip: string) => d.dhcp.excluded.some((e) => { const a = ipToInt(e.from), b = ipToInt(e.to), x = ipToInt(ip); return a !== null && b !== null && x !== null && x >= a && x <= b; });

export function dhcpEval(d: Device): { bindings: DhcpBinding[]; fails: DhcpFail[] } {
  const bindings: DhcpBinding[] = [];
  const fails: DhcpFail[] = [];
  const taken = new Set<string>();
  const alloc = (net: string, mask: string, skip?: (ip: string) => boolean): string | undefined => {
    const first = (ipToInt(net) ?? 0) + 1;
    const last = (ipToInt(net) ?? 0) + (2 ** (32 - maskToPrefix(mask))) - 2;
    for (let x = first; x <= last; x++) { const ip = intToIp(x); if (!taken.has(ip) && !inExcluded(d, ip) && !(skip && skip(ip))) return ip; }
    return undefined;
  };
  for (const c of d.world.dhcpClients) {
    const i = findIface(d, c.ifname);
    if (!i || !i.ip || !i.mask || !upIface(d, i)) { fails.push({ id: c.id, why: 'Giao diện gateway chưa có IP hoặc chưa up.' }); continue; }
    const pool = d.dhcp.pools.find((p) => p.net && p.mask && inSubnet(i.ip!, p.net, p.mask));
    if (pool) {
      const ip = alloc(pool.net!, pool.mask!);
      if (!ip) { fails.push({ id: c.id, why: 'Pool đã hết địa chỉ.' }); continue; }
      taken.add(ip); bindings.push({ ip, id: c.id, pool: pool.name, via: 'local' });
      continue;
    }
    const srv = (i.helpers ?? []).map((h) => d.world.dhcpServers.find((s) => s.ip === h)).find((s) => s && inSubnet(i.ip!, s.net, s.mask));
    if (srv) {
      const ip = alloc(srv.net, srv.mask, (x) => x === srv.router);
      if (ip) { taken.add(ip); bindings.push({ ip, id: c.id, pool: `relay ${srv.ip}`, via: 'relay' }); continue; }
    }
    fails.push({ id: c.id, why: (i.helpers ?? []).length ? 'Server DHCP từ xa không có pool cho subnet này.' : 'Không có pool khớp subnet của giao diện và chưa có ip helper-address.' });
  }
  return { bindings, fails };
}

export function showDhcpBinding(d: Device): string {
  const { bindings } = dhcpEval(d);
  if (bindings.length === 0) return 'Bindings from all pools not associated with VRF:\nIP address          Client-ID/              Lease expiration        Type\n                    Hardware address/\n                    User name';
  const L = ['Bindings from all pools not associated with VRF:', 'IP address          Client-ID/              Lease expiration        Type', '                    Hardware address/', '                    User name'];
  for (const b of bindings) if (b.via === 'local') L.push(`${pad(b.ip, 20)}${pad(b.id, 24)}${pad('Jan 02 2027 08:00 AM', 24)}Automatic`);
  return L.join('\n');
}

export function showDhcpPool(d: Device): string {
  const { bindings } = dhcpEval(d);
  if (d.dhcp.pools.length === 0) return '';
  return d.dhcp.pools.map((p) => {
    const total = p.net && p.mask ? 2 ** (32 - maskToPrefix(p.mask)) - 2 : 0;
    const leased = bindings.filter((b) => b.pool === p.name).length;
    const first = p.net ? intToIp((ipToInt(p.net) ?? 0) + 1) : '0.0.0.0';
    const last = p.net && p.mask ? intToIp((ipToInt(p.net) ?? 0) + total) : '0.0.0.0';
    return [`Pool ${p.name} :`, ' Utilization mark (high/low)    : 100 / 0', ' Subnet size (first/next)       : 0 / 0', ` Total addresses                : ${total}`, ` Leased addresses               : ${leased}`, ' Pending event                  : none',
      ' 1 subnet is currently in the pool :', ' Current index        IP address range                    Leased addresses', ` ${pad(first, 20)} ${pad(first + '  -  ' + last, 35)} ${leased}`].join('\n');
  }).join('\n\n');
}

/* ===================================================================== */
/* BGP                                                                    */
/* ===================================================================== */

export function bgpRid(d: Device): string {
  if (d.bgp?.routerId) return d.bgp.routerId;
  const ips = (names: (i: Iface) => boolean) => d.ifaces.filter((i) => i.ip && i.mask && names(i) && upIface(d, i)).map((i) => ipToInt(i.ip!)!).sort((a, b) => b - a);
  const lo = ips((i) => i.name.startsWith('Loopback'))[0];
  const any = ips(() => true)[0];
  return intToIp(lo ?? any ?? 0);
}

export type BgpState = 'Established' | 'Active' | 'Idle';
export interface BgpNbrView { n: BgpNeighbor; peer?: BgpPeer; state: BgpState; reason: string; received: string[]; ifname?: string }

export function bgpNeighbors(d: Device): BgpNbrView[] {
  if (!d.bgp) return [];
  return d.bgp.neighbors.map((n) => {
    const link = d.ifaces.find((i) => i.ip && i.mask && !i.vrf && upIface(d, i) && inSubnet(n.ip, i.ip, i.mask));
    if (n.shutdown) return { n, state: 'Idle', reason: 'Neighbor đang bị shutdown (Idle, Admin).', received: [] };
    if (n.remoteAs === undefined) return { n, state: 'Idle', reason: 'Chưa khai báo remote-as.', received: [] };
    if (!link) return { n, state: 'Idle', reason: 'Không có đường tới địa chỉ neighbor (cổng down hoặc sai subnet).', received: [] };
    const peer = d.world.bgpPeers.find((p) => p.ip === n.ip);
    if (!peer) return { n, state: 'Active', reason: 'Neighbor không trả lời (sai địa chỉ?).', received: [], ifname: link.name };
    if (peer.asn !== n.remoteAs) return { n, peer, state: 'Active', reason: `Sai remote-as: neighbor thực sự ở AS ${peer.asn} (peer in wrong AS).`, received: [], ifname: link.name };
    if (peer.expectAs !== d.bgp!.asn) return { n, peer, state: 'Active', reason: `Neighbor mong chờ ta ở AS ${peer.expectAs}, không phải AS ${d.bgp!.asn}.`, received: [], ifname: link.name };
    return { n, peer, state: 'Established', reason: '', received: peer.advertises, ifname: link.name };
  });
}

/** Lệnh network chỉ quảng bá khi bảng định tuyến có đúng prefix đó (không tính tuyến BGP). */
export function bgpAdvertised(d: Device, rib: Route[]): string[] {
  if (!d.bgp) return [];
  return d.bgp.nets.filter((n) => rib.some((r) => r.code !== 'B' && r.code !== 'L' && r.net === n.net && r.mask === n.mask)).map((n) => `${n.net}/${maskToPrefix(n.mask)}`);
}

export function bgpRoutes(d: Device, base: Route[]): Route[] {
  const out: Route[] = [];
  for (const v of bgpNeighbors(d)) {
    if (v.state !== 'Established') continue;
    for (const adv of v.received) {
      const [net, len] = adv.split('/');
      const mask = prefixToMask(Number(len));
      if (base.some((r) => r.net === net && r.mask === mask && r.code !== 'L' && r.ad < 20)) continue;
      out.push({ code: 'B', net: net!, mask, via: v.n.ip, ifname: v.ifname, ad: 20, metric: 0 });
    }
  }
  return out;
}

export function showBgpSummary(d: Device): string {
  if (!d.bgp) return '% BGP not active';
  const base = computeRoutes(d, undefined, true);
  const adv = bgpAdvertised(d, base);
  const nb = bgpNeighbors(d);
  const learned = nb.reduce((a, v) => a + v.received.length, 0);
  const L = [`BGP router identifier ${bgpRid(d)}, local AS number ${d.bgp.asn}`, `BGP table version is ${adv.length + learned + 1}, main routing table version ${adv.length + learned + 1}`, `${adv.length + learned} network entries using ${(adv.length + learned) * 216} bytes of memory`, ''];
  if (nb.length === 0) return L.join('\n');
  L.push('Neighbor        V           AS MsgRcvd MsgSent   TblVer  InQ OutQ Up/Down  State/PfxRcd');
  for (const v of nb) {
    const est = v.state === 'Established';
    const st = v.n.shutdown ? 'Idle (Admin)' : est ? String(v.received.length) : v.state;
    const col = (n: number | string, w: number) => String(n).padStart(w);
    L.push(`${pad(v.n.ip, 16)}4${col(v.n.remoteAs ?? 0, 12)}${col(est ? 12 : 0, 8)}${col(est ? 12 : 0, 8)}${col(est ? adv.length + learned + 1 : 0, 9)}${col(0, 5)}${col(0, 5)} ${pad(est ? '00:05:10' : 'never', 9)}${st}`);
  }
  return L.join('\n');
}

const bgpRow = (net: string, nh: string, weight: number, path: string) => ` *>  ${pad(net, 17)}${pad(nh, 20)}${String(0).padStart(6)} ${''.padStart(6)} ${String(weight).padStart(6)} ${path}i`;

export function showIpBgp(d: Device): string {
  if (!d.bgp) return '% BGP not active';
  const base = computeRoutes(d, undefined, true);
  const L = [`BGP table version is 3, local router ID is ${bgpRid(d)}`, 'Status codes: s suppressed, d damped, h history, * valid, > best, i - internal,', '              r RIB-failure, S Stale, m multipath, b backup-path, f RT-Filter,', '              x best-external, a additional-path, c RIB-compressed,', 'Origin codes: i - IGP, e - EGP, ? - incomplete', '', '     Network          Next Hop            Metric LocPrf Weight Path'];
  const rows: { net: string; len: number; row: string }[] = [];
  for (const a of bgpAdvertised(d, base)) { const [n, l] = a.split('/'); rows.push({ net: n!, len: Number(l), row: `${bgpRow(a, '0.0.0.0', 32768, '')}` }); }
  for (const v of bgpNeighbors(d)) for (const a of v.received) { const [n, l] = a.split('/'); rows.push({ net: n!, len: Number(l), row: bgpRow(a, v.n.ip, 0, `${v.peer!.asn} `) }); }
  rows.sort((a, b) => (ipToInt(a.net) ?? 0) - (ipToInt(b.net) ?? 0) || a.len - b.len);
  return [...L, ...rows.map((r) => r.row)].join('\n');
}

export function showBgpNeighbor(d: Device, ip?: string): string {
  const list = bgpNeighbors(d).filter((v) => !ip || v.n.ip === ip);
  if (list.length === 0) return ip ? `% No such neighbor ${ip}` : '% No BGP neighbors configured';
  return list.map((v) => {
    const ext = v.n.remoteAs === d.bgp!.asn ? 'internal' : 'external';
    const L = [`BGP neighbor is ${v.n.ip},  remote AS ${v.n.remoteAs ?? 'unknown'}, ${ext} link`, `  BGP version 4, remote router ID ${v.state === 'Established' ? v.peer!.ip : '0.0.0.0'}`, `  BGP state = ${v.state}${v.state === 'Established' ? ', up for 00:05:10' : ''}`];
    if (v.state !== 'Established') L.push(`  Chẩn đoán của app: ${v.reason}`);
    else L.push(`  Prefixes Current:  Sent ${bgpAdvertised(d, computeRoutes(d, undefined, true)).length}  Received ${v.received.length}`);
    return L.join('\n');
  }).join('\n\n');
}

export function showBgpAdvertised(d: Device, ip: string): string {
  const v = bgpNeighbors(d).find((x) => x.n.ip === ip);
  if (!v) return `% No such neighbor ${ip}`;
  if (v.state !== 'Established') return '% Neighbor chưa Established nên chưa gửi gì.';
  const adv = bgpAdvertised(d, computeRoutes(d, undefined, true));
  const L = [`BGP table version is 3, local router ID is ${bgpRid(d)}`, '     Network          Next Hop            Metric LocPrf Weight Path'];
  for (const a of adv) L.push(`${bgpRow(a, '0.0.0.0', 32768, '')}`);
  L.push('', `Total number of prefixes ${adv.length}`);
  return L.join('\n');
}

/* ===================================================================== */
/* Dòng cấu hình cho show running-config                                  */
/* ===================================================================== */

export function ifaceRunningExtra(i: Iface): string[] {
  const L: string[] = [];
  if (i.nat) L.push(` ip nat ${i.nat}`);
  for (const h of i.helpers ?? []) L.push(` ip helper-address ${h}`);
  if (i.hsrpVersion === 2) L.push(' standby version 2');
  for (const g of i.hsrp ?? []) {
    if (g.ip) L.push(` standby ${g.group} ip ${g.ip}`);
    if (g.priority !== 100) L.push(` standby ${g.group} priority ${g.priority}`);
    if (g.preempt) L.push(` standby ${g.group} preempt`);
  }
  if (i.portfast) L.push(' spanning-tree portfast');
  if (i.bpduguard === true) L.push(' spanning-tree bpduguard enable');
  if (i.bpduguard === false) L.push(' spanning-tree bpduguard disable');
  return L;
}

export function globalRunningExtra(d: Device): string[] {
  const L: string[] = [];
  if (d.kind === 'switch') {
    if (d.stp.mode !== 'pvst') L.push(`spanning-tree mode ${d.stp.mode}`);
    if (d.stp.pfDefault) L.push('spanning-tree portfast default');
    if (d.stp.bgDefault) L.push('spanning-tree portfast bpduguard default');
    for (const [v, p] of Object.entries(d.stp.prio)) L.push(`spanning-tree vlan ${v} priority ${p}`);
    if (L.length) L.push('!');
  }
  const dh: string[] = [];
  for (const e of d.dhcp.excluded) dh.push(`ip dhcp excluded-address ${e.from}${e.to !== e.from ? ' ' + e.to : ''}`);
  for (const p of d.dhcp.pools) {
    dh.push(`ip dhcp pool ${p.name}`);
    if (p.net && p.mask) dh.push(` network ${p.net} ${p.mask}`);
    if (p.router) dh.push(` default-router ${p.router}`);
    if (p.dns) dh.push(` dns-server ${p.dns}`);
    if (p.domain) dh.push(` domain-name ${p.domain}`);
    if (p.lease) dh.push(` lease ${p.lease}`);
    dh.push('!');
  }
  if (dh.length) L.push(...dh, ...(d.dhcp.pools.length === 0 ? ['!'] : []));
  const nt: string[] = [];
  for (const p of d.nat.pools) nt.push(`ip nat pool ${p.name} ${p.start} ${p.end} netmask ${p.mask}`);
  for (const r of d.nat.rules) nt.push(`ip nat inside source list ${r.acl} ${r.iface ? 'interface ' + r.iface : 'pool ' + r.pool}${r.overload ? ' overload' : ''}`);
  for (const s of d.nat.statics) nt.push(`ip nat inside source static ${s.local} ${s.global}`);
  if (nt.length) L.push(...nt, '!');
  return L;
}

export function bgpRunning(d: Device): string[] {
  if (!d.bgp) return [];
  const b = d.bgp;
  const L = [`router bgp ${b.asn}`];
  if (b.routerId) L.push(` bgp router-id ${b.routerId}`);
  for (const n of b.nets) L.push(` network ${n.net} mask ${n.mask}`);
  for (const n of b.neighbors) {
    if (n.remoteAs !== undefined) L.push(` neighbor ${n.ip} remote-as ${n.remoteAs}`);
    if (n.desc) L.push(` neighbor ${n.ip} description ${n.desc}`);
    if (n.shutdown) L.push(` neighbor ${n.ip} shutdown`);
  }
  L.push('!');
  return L;
}

export { networkOf };
