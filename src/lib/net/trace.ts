import { findIface, opTrunk, shortName } from '../cli/device.ts';
import type { Device } from '../cli/device.ts';
import { inSubnet, ipToInt, maskToPrefix, networkOf } from '../cli/net.ts';
import { computeRoutes, ifStatus, installed } from '../cli/show.ts';
import type { Route } from '../cli/show.ts';
import { egress, flood, ingress, isErrDisabled, label, macOfIf, physOf, pk, portUp, routerIface } from './sim.ts';
import type { Learn, Net, Point, Tag, Why } from './sim.ts';

/* Đi theo một gói ICMP từng chặng. Mỗi bước nói thiết bị quyết định gì và vì sao,
   khi hỏng thì nói hỏng ở đâu và sửa thế nào. */

export type FailCode = 'no-ip' | 'no-gw' | 'gw-outside' | 'no-route' | 'no-owner' | 'owner-down' | 'no-cable' | 'link-down' | 'err-disabled' | Why | 'router-tag' | 'host-tag' | 'svi' | 'loop' | 'not-mine' | 'iface-down' | 'no-l3';
export interface Fail { node: string; code: FailCode; why: string; fix: string; nodes?: string[] }
export interface Step {
  node: string;
  /** Cáp vừa đi qua để tới đây */
  cable?: string;
  from?: string;
  leg: 'go' | 'back';
  kind: 'send' | 'switch' | 'route' | 'arrive' | 'drop';
  text: string;
  arp?: string;
  /** Khung mà thiết bị này gửi đi (ở bước nhận: khung vừa tới). vlan null là không gắn thẻ. */
  smac?: string; dmac?: string; vlan?: Tag;
  src: string; dst: string; ttl: number;
}
export interface Leg { ok: boolean; steps: Step[]; fail?: Fail; misses: number; hops: { node: string; ip?: string }[]; at?: string }
export interface Ping { ok: boolean; steps: Step[]; fail?: Fail; phase?: 'go' | 'back'; src: string; dst: string; misses: number; go: Leg; back?: Leg; notes: string[] }

interface L3 { node: string; iface: string; ip: string; mask: string }
const SN = (net: Net, node: string, port: string) => `${shortName(port)} của ${label(net, node)}`;

function l3Of(net: Net): L3[] {
  const out: L3[] = [];
  for (const x of net.nodes.values()) {
    if (x.host) { if (x.host.ip) out.push({ node: x.id, iface: 'eth0', ip: x.host.ip, mask: x.host.mask }); } else for (const i of x.dev!.ifaces) if (i.ip && i.mask && !i.vrf) out.push({ node: x.id, iface: i.name, ip: i.ip, mask: i.mask });
  }
  return out;
}
export const owners = (net: Net, ip: string) => l3Of(net).filter((o) => o.ip === ip);
function l3Up(net: Net, o: L3): boolean {
  const d = net.nodes.get(o.node)?.dev;
  return d ? ifStatus(d, findIface(d, o.iface)!).proto === 'up' : portUp(net, o.node, 'eth0');
}

/* ---------- Vì sao hai giao diện không nghe thấy nhau ---------- */

interface Seg { from: string; fp: string; to: string; tp: string; cable: string }

/** Đường cáp hợp lý nhất từ nơi gửi tới đích, kể cả khi có chỗ đang hỏng. Chỉ đi xuyên qua switch. */
function physical(net: Net, src: string, srcPort: string | null, dst: string, dstPort: string | null): Seg[] | null {
  const best = new Map<string, { w: number; path: Seg[] }>([[src, { w: 0, path: [] }]]);
  const q = [src];
  let goal: { w: number; path: Seg[] } | null = null;
  while (q.length) {
    q.sort((a, b) => best.get(a)!.w - best.get(b)!.w);
    const u = q.shift()!;
    const cur = best.get(u)!;
    if (u !== src && net.nodes.get(u)?.kind !== 'switch') continue;
    for (const [key, p] of net.peers) {
      const [id, port] = key.split('|') as [string, string];
      if (id !== u || (u === src && srcPort && port !== srcPort)) continue;
      const stp = (n: string, pt: string) => Object.values(net.nodes.get(n)?.dev?.world.net?.stp ?? {}).some((s) => s.ports.some((r) => r.name === pt && r.sts === 'BLK'));
      const w = cur.w + (portUp(net, id, port) ? 1 : 1000) + (stp(id, port) || stp(p.node, p.port) ? 100 : 0);
      const cand = { w, path: [...cur.path, { from: id, fp: port, to: p.node, tp: p.port, cable: p.cable.id }] };
      if (p.node === dst) { if ((!dstPort || p.port === dstPort) && (!goal || w < goal.w)) goal = cand; if (net.nodes.get(dst)?.kind !== 'switch') continue; }
      if (w < (best.get(p.node)?.w ?? Infinity)) { best.set(p.node, cand); if (!q.includes(p.node)) q.push(p.node); }
    }
  }
  return goal ? goal.path : null;
}

function portFail(net: Net, s: Seg): Fail | null {
  for (const [n, p] of [[s.from, s.fp], [s.to, s.tp]] as const) {
    const d = net.nodes.get(n)?.dev;
    const i = d && findIface(d, p);
    if (i?.shutdown) return { node: n, code: 'link-down', why: `Cổng ${SN(net, n, p)} đang shutdown.`, fix: `Trên ${label(net, n)}: interface ${shortName(p)}, rồi no shutdown.` };
  }
  for (const [n, p] of [[s.from, s.fp], [s.to, s.tp]] as const) if (isErrDisabled(net, n, p)) return { node: n, code: 'err-disabled', why: `Cổng ${SN(net, n, p)} bị err-disabled: BPDU guard bật mà cổng lại nhận BPDU từ một switch.`, fix: 'Cổng nối switch thì bỏ PortFast và BPDU guard. Cổng dành cho máy thì rút switch lạ ra.' };
  return null;
}

function vlanFail(net: Net, node: string, port: string, v: number, why: Why, dir: 'in' | 'out'): Fail {
  const name = label(net, node);
  const d = net.nodes.get(node)!.dev!;
  const i = findIface(d, port)!;
  const p = shortName(port);
  switch (why) {
    case 'vlan-missing': return { node, code: why, why: `${name} không có VLAN ${v} trong bảng VLAN nên bỏ khung.`, fix: `Trên ${name}: vlan ${v}.` };
    case 'not-allowed': return { node, code: why, why: `Trunk ${p} của ${name} không cho VLAN ${v} đi qua (đang cho: ${i.trunkVlans}).`, fix: `Trên ${name}, interface ${p}: switchport trunk allowed vlan add ${v}.` };
    case 'other-vlan': return { node, code: why, why: `Khung đang ở VLAN ${v}, còn cổng ${p} của ${name} thuộc VLAN ${i.vlan}. Hai VLAN khác nhau là hai mạng lớp 2 tách rời.`, fix: `Nếu hai đầu phải cùng VLAN: interface ${p}, switchport access vlan ${v}. Nếu cố ý khác VLAN thì phải đi qua router.` };
    case 'tag-on-access': return { node, code: why, why: `Khung mang thẻ VLAN ${v} tới ${p} của ${name}, nhưng đây là cổng access VLAN ${i.vlan} nên bị bỏ.`, fix: `Cho hai đầu cùng kiểu: interface ${p}, switchport mode trunk.` };
    case 'inconsistent': return { node, code: why, why: `STP khóa ${p} của ${name} ở VLAN ${v} vì hai đầu dây lệch cấu hình (${opTrunk(i) ? 'native VLAN khác nhau' : 'một đầu trunk, một đầu access'}).`, fix: 'So cấu hình hai đầu: cùng là trunk và cùng native VLAN. Xem show spanning-tree, dòng BKN*.' };
    case 'blocked': return { node, code: why, why: `STP đang chặn ${p} của ${name} ở VLAN ${v} để tránh vòng lặp, và không còn đường nào khác ${dir === 'in' ? 'vào' : 'ra'}.`, fix: `Xem show spanning-tree vlan ${v} trên các switch. Thường do đường chính thiếu VLAN ${v} trên trunk.` };
  }
}

/** Lý do khung từ giao diện này không tới được giao diện kia. Trả về cả đoạn cáp đã đi được. */
function whyUnreached(net: Net, src: { node: string; iface: string }, dst: L3): { fail: Fail; done: Seg[] } {
  const S = net.nodes.get(src.node)!, D = net.nodes.get(dst.node)!;
  const sPort = S.kind === 'switch' ? null : physOf(src.iface);
  const dPort = D.kind === 'switch' ? null : physOf(dst.iface);
  const sName = label(net, src.node), dName = label(net, dst.node);
  const path = physical(net, src.node, sPort, dst.node, dPort);
  const done: Seg[] = [];
  if (!path) {
    const bare = sPort && !net.peers.has(pk(src.node, sPort)) ? [src.node, sPort] : dPort && !net.peers.has(pk(dst.node, dPort)) ? [dst.node, dPort] : null;
    return { done, fail: { node: bare?.[0] ?? src.node, code: 'no-cable', why: bare ? `Cổng ${SN(net, bare[0]!, bare[1]!)} chưa cắm cáp.` : `Không có đường cáp nào từ ${sName} tới ${dName} mà chỉ đi qua switch.`, fix: bare ? 'Nối cáp cho cổng đó.' : 'Kiểm tra dây, hoặc xem hai bên có thật sự cùng một mạng không.' } };
  }
  let tag: Tag = null;
  let vlan: number | null = null;
  if (S.kind === 'router') { const i = findIface(S.dev!, src.iface)!; tag = i.dot1q && !i.dot1qNative ? i.dot1q : null; }
  if (S.kind === 'switch') vlan = Number(src.iface.slice(4));
  for (const s of path) {
    const bad = portFail(net, s);
    if (bad) { if (bad.node === s.to) done.push(s); return { fail: bad, done }; }
    if (vlan !== null) {
      const d = net.nodes.get(s.from)!.dev!;
      const e = egress(d, findIface(d, s.fp)!, vlan);
      if (e.why) return { done, fail: vlanFail(net, s.from, s.fp, vlan, e.why, 'out') };
      tag = e.tag;
    }
    done.push(s);
    const y = net.nodes.get(s.to)!;
    if (y.kind === 'switch') {
      const g = ingress(y.dev!, findIface(y.dev!, s.tp)!, tag);
      if (g.why) return { done, fail: vlanFail(net, s.to, s.tp, g.v, g.why, 'in') };
      vlan = g.v;
      if (s.to === dst.node) return { done, fail: { node: s.to, code: 'svi', why: `Khung tới ${dName} ở VLAN ${g.v}, nhưng địa chỉ ${dst.ip} nằm trên ${dst.iface}.`, fix: `Đặt địa chỉ quản trị ở interface vlan ${g.v}, hoặc đưa cổng về đúng VLAN.` } };
    } else if (y.host) return { done, fail: { node: s.to, code: 'host-tag', why: `${dName} nhận khung có thẻ VLAN ${tag} nên bỏ. Máy thường chỉ hiểu khung không thẻ.`, fix: 'Đổi cổng switch nối máy thành access, đúng VLAN.' } };
    else {
      const got = routerIface(y.dev!, s.tp, tag);
      const t = findIface(y.dev!, dst.iface)!;
      const a = tag === null ? 'không mang thẻ' : `mang thẻ VLAN ${tag}`;
      const w = t.dot1q ? `chờ khung của VLAN ${t.dot1q}` : 'chỉ nhận khung không thẻ';
      return { done, fail: { node: s.to, code: 'router-tag', why: `Khung tới ${SN(net, s.to, s.tp)} ${a}${got ? `, rơi vào ${shortName(got.name)}` : ', không giao diện con nào nhận'}. Địa chỉ ${dst.ip} nằm trên ${shortName(dst.iface)}, giao diện này ${w}.`, fix: 'Cổng switch nối router phải là trunk, và số trong encapsulation dot1Q phải khớp VLAN.' } };
    }
  }
  return { done, fail: { node: dst.node, code: 'no-cable', why: `Khung không tới được ${dName}.`, fix: 'Kiểm tra cáp và VLAN dọc đường.' } };
}

/* ---------- Tra bảng định tuyến ---------- */

const hash = (a: string, b: string) => ((ipToInt(a) ?? 0) + (ipToInt(b) ?? 0)) >>> 0;
export function lookup(d: Device, dst: string, src = '0.0.0.0'): { route: Route; of: number } | null {
  const c = installed(computeRoutes(d)).filter((r) => r.code !== 'L' && inSubnet(dst, r.net, r.mask));
  if (c.length === 0) return null;
  const len = Math.max(...c.map((r) => maskToPrefix(r.mask)));
  const top = c.filter((r) => maskToPrefix(r.mask) === len);
  return { route: top[hash(src, dst) % top.length]!, of: top.length };
}
const srcName: Record<Route['code'], string> = { C: 'nối trực tiếp', L: 'nối trực tiếp', S: 'đường tĩnh', O: 'OSPF', 'O IA': 'OSPF liên vùng', 'O E2': 'OSPF mặc định', D: 'EIGRP', B: 'BGP' };

const addArp = (l: Learn, node: string, ip: string, mac: string, ifname: string) => { const t = (l.arp[node] ??= []); const k = t.findIndex((a) => a.ip === ip); if (k >= 0) t[k] = { ip, mac, ifname }; else t.push({ ip, mac, ifname }); };
const addMac = (l: Learn, node: string, vlan: number, mac: string, port: string) => { const t = (l.macs[node] ??= []); const k = t.findIndex((a) => a.mac === mac && a.vlan === vlan); if (k >= 0) t[k] = { vlan, mac, port }; else t.push({ vlan, mac, port }); };

/* ---------- Một chiều ---------- */

const MAX_VISITS = 3;

export function send(net: Net, from: string, src: string, dst: string, leg: 'go' | 'back', learn: Learn, srcTtl?: number): Leg {
  const steps: Step[] = [];
  const hops: Leg['hops'] = [];
  const visits = new Map<string, number>();
  let misses = 0;
  /** Đoạn dây vừa đưa gói tới thiết bị hiện tại */
  let wire: Partial<Step> = {};
  let cur = from;
  let ttl = srcTtl ?? (net.nodes.get(from)?.host ? 128 : 255);
  const base = () => ({ leg, src, dst, ttl });
  const stop = (fail: Fail, extra: Partial<Step> = wire): Leg => { steps.push({ ...base(), node: fail.node, kind: 'drop', text: fail.why, ...extra }); return { ok: false, steps, fail, misses, hops, at: cur }; };

  for (let guard = 0; guard < 80; guard++) {
    const x = net.nodes.get(cur);
    if (!x) return stop({ node: cur, code: 'no-l3', why: 'Thiết bị gửi không còn trên bàn.', fix: 'Chọn thiết bị khác.' });
    const me = label(net, cur);
    const mine = owners(net, dst).find((o) => o.node === cur);
    if (mine && (l3Up(net, mine) || x.host)) { steps.push({ ...base(), node: cur, kind: 'arrive', text: `${dst} là địa chỉ của chính ${me}.` }); return { ok: true, steps, misses, hops, at: cur }; }
    let nh: string;
    let eg: string;
    let text: string;
    if (x.host) {
      const h = x.host;
      if (!h.ip) return stop({ node: cur, code: 'no-ip', why: `${me} chưa có địa chỉ IP.`, fix: `Chọn ${me} rồi nhập địa chỉ, mặt nạ và gateway.` });
      eg = 'eth0';
      const mynet = `${networkOf(h.ip, h.mask)}/${maskToPrefix(h.mask)}`;
      if (inSubnet(dst, h.ip, h.mask)) { nh = dst; text = `${dst} nằm trong mạng ${mynet} của ${me}, nên gửi thẳng, không qua gateway.`; } else if (!h.gw) return stop({ node: cur, code: 'no-gw', why: `${dst} nằm ngoài mạng ${mynet}, mà ${me} chưa khai gateway nên không biết gửi cho ai.`, fix: `Đặt gateway cho ${me} là địa chỉ router trong mạng ${mynet}.` });
      else if (!inSubnet(h.gw, h.ip, h.mask)) return stop({ node: cur, code: 'gw-outside', why: `Gateway ${h.gw} của ${me} không nằm trong mạng ${mynet} nên không dùng được.`, fix: 'Gateway phải cùng mạng với máy. Kiểm tra lại địa chỉ, mặt nạ và gateway.' });
      else { nh = h.gw; text = `${dst} nằm ngoài mạng ${mynet}, nên ${me} gửi cho gateway ${h.gw}.`; }
    } else {
      const d = x.dev!;
      const r = lookup(d, dst, src);
      if (!r) {
        const down = d.ifaces.find((i) => i.ip && i.mask && inSubnet(dst, i.ip, i.mask) && ifStatus(d, i).proto !== 'up');
        if (down) { const st = ifStatus(d, down); return stop({ node: cur, code: 'iface-down', why: `Mạng chứa ${dst} nằm trên ${shortName(down.name)} của ${me}, nhưng cổng này đang ${st.status}/${st.proto} nên đường không có trong bảng.`, fix: st.status === 'administratively down' ? `Trên ${me}: interface ${shortName(physOf(down.name))}, no shutdown.` : 'Kiểm tra cáp và cổng ở đầu kia.' }); }
        return stop({ node: cur, code: 'no-route', why: x.kind === 'switch' ? `${me} là switch lớp 2, không có đường tới ${dst}. Nó cần ip default-gateway để gửi ra khỏi mạng quản trị.` : `Bảng định tuyến của ${me} không có đường nào khớp ${dst}${leg === 'back' ? ', là nơi gói trả lời phải về' : ''}.`, fix: x.kind === 'switch' ? `Trên ${me}: ip default-gateway <địa chỉ router>.` : `Trên ${me}: thêm ip route, hoặc cho OSPF quảng bá mạng chứa ${dst}. Kiểm tra bằng show ip route.` });
      }
      eg = r.route.ifname!;
      nh = r.route.via ?? dst;
      text = `${me} tra bảng: ${dst} khớp ${r.route.net}/${maskToPrefix(r.route.mask)} (${srcName[r.route.code]}), ra ${shortName(eg)}${r.route.via ? `, chuyển cho ${nh}` : ', đích nằm ngay trong mạng này'}.${r.of > 1 ? ` Có ${r.of} đường bằng nhau, cặp địa chỉ này dùng đường đang hiện.` : ''}`;
    }
    // Hỏi ARP trong miền quảng bá của giao diện ra
    const pts = flood(net, cur, eg);
    const ipOn = (p: Point) => { if (!p.l3) return undefined; const y = net.nodes.get(p.node)!; return y.host ? y.host.ip : findIface(y.dev!, p.l3)?.ip; };
    let hit = pts.findIndex((p) => ipOn(p) === nh);
    let arp: string | undefined;
    let proxy = false;
    if (hit < 0) {
      // Proxy ARP (IOS bật sẵn): router có đường tới nơi khác thì trả lời thay
      const myIp = x.host ? x.host.ip : findIface(x.dev!, eg)?.ip;
      hit = pts.findIndex((p) => {
        const y = net.nodes.get(p.node)!;
        if (y.kind !== 'router' || !p.l3 || !myIp) return false;
        const i = findIface(y.dev!, p.l3)!;
        if (!i.ip || !i.mask || i.vrf || !inSubnet(myIp, i.ip, i.mask)) return false;
        const r = lookup(y.dev!, nh);
        return !!r && r.route.ifname !== p.l3;
      });
      proxy = hit >= 0;
    }
    const known = learn.arp[cur]?.some((a) => a.ip === nh);
    if (hit < 0) {
      const all = owners(net, nh);
      const own = all[0];
      if (!own) {
        const what = nh === dst ? 'Không thiết bị nào trên bàn mang địa chỉ này' : x.host ? 'Không thiết bị nào mang địa chỉ gateway này' : 'Không thiết bị nào mang địa chỉ next hop này';
        return stop({ node: cur, code: 'no-owner', why: `${me} hỏi ARP "ai có ${nh}?" nhưng không ai trả lời. ${what}.`, fix: nh === dst ? 'Kiểm tra lại địa chỉ đích.' : x.host ? 'So gateway của máy với địa chỉ thật trên router.' : 'So next hop trong ip route với địa chỉ thật của router kế tiếp.' });
      }
      const { fail, done } = whyUnreached(net, { node: cur, iface: eg }, own);
      steps.push({ ...base(), ...wire, node: cur, kind: steps.length ? 'route' : 'send', text, arp: `Hỏi ARP: ai có ${nh}?` });
      for (const s of done.slice(0, fail.node === done[done.length - 1]?.to ? -1 : undefined)) steps.push({ ...base(), node: s.to, from: s.from, cable: s.cable, kind: 'switch', text: `${label(net, s.to)} phát khung ARP ra các cổng cùng VLAN.` });
      const last = done[done.length - 1];
      return stop({ ...fail, why: `${fail.why} Vì vậy câu hỏi ARP "ai có ${nh}?" không có trả lời.` }, last && last.to === fail.node ? { from: last.from, cable: last.cable } : {});
    }
    // Lần ngược cây để có đường đi
    const path: Point[] = [];
    for (let k = hit; k >= 0; k = pts[k]!.prev) path.unshift(pts[k]!);
    const end = path[path.length - 1]!;
    const smac = macOfIf(net, cur, eg), dmac = macOfIf(net, end.node, end.l3!);
    if (!known) {
      if (x.dev) misses++;
      arp = proxy ? `ARP hỏi ${nh}. ${label(net, end.node)} trả lời thay (proxy ARP) bằng MAC ${dmac}.` : `ARP hỏi ${nh}. ${label(net, end.node)} trả lời: MAC ${dmac}.`;
      addArp(learn, cur, nh, dmac, eg);
      const myIp = x.host ? x.host.ip : findIface(x.dev!, eg)?.ip;
      if (myIp && !proxy) addArp(learn, end.node, myIp, smac, end.l3!);
    }
    for (let k = 0; k < path.length; k++) {
      const p = path[k]!;
      const y = net.nodes.get(p.node)!;
      if (p.vlan === undefined) continue;
      addMac(learn, p.node, p.vlan, smac, p.port);
      const nx = path[k + 1];
      if (nx) { const back = net.peers.get(pk(nx.node, nx.port))!; addMac(learn, p.node, p.vlan, dmac, back.port); } else if (y.kind === 'switch') continue;
    }
    const n = (visits.get(cur) ?? 0) + 1;
    visits.set(cur, n);
    if (n >= MAX_VISITS) {
      const ring = [...new Set(hops.slice(-4).map((h) => h.node))];
      return stop({ node: cur, code: 'loop', nodes: ring, why: `Gói quay lại ${me} lần thứ ${n}. ${ring.map((r) => label(net, r)).join(' và ')} đang chuyển gói cho nhau: vòng lặp định tuyến. Mỗi chặng TTL giảm 1, về 0 thì gói bị hủy.`, fix: 'Xem show ip route trên các router này. Ít nhất một router có đường (thường là đường mặc định) trỏ ngược lại.' });
    }
    // Bước này cho thấy khung mới mà thiết bị sắp gửi; đoạn dây là đoạn vừa đi vào
    steps.push({ ...base(), node: cur, kind: steps.length ? 'route' : 'send', text, arp, smac, dmac, vlan: path[0]!.tag, from: wire.from, cable: wire.cable });
    let from2 = cur;
    for (const p of path.slice(0, -1)) {
      const nx = path[path.indexOf(p) + 1]!;
      const outPort = net.peers.get(pk(nx.node, nx.port))!.port;
      steps.push({ ...base(), node: p.node, from: from2, cable: p.cable, kind: 'switch', smac, dmac, vlan: nx.tag, text: `${label(net, p.node)} nhận ở ${shortName(p.port)}, VLAN ${p.vlan}. MAC đích nằm sau ${shortName(outPort)} nên chuyển ra đó${nx.tag !== null ? `, gắn thẻ VLAN ${nx.tag}` : ', không gắn thẻ'}.` });
      from2 = p.node;
    }
    const T = net.nodes.get(end.node)!;
    const inIp = T.host ? T.host.ip : findIface(T.dev!, end.l3!)?.ip;
    hops.push({ node: end.node, ip: inIp });
    wire = { from: from2, cable: end.cable, smac, dmac, vlan: end.tag };
    const own = owners(net, dst).find((o) => o.node === end.node);
    if (own && (l3Up(net, own) || T.host)) {
      steps.push({ ...base(), node: end.node, kind: 'arrive', text: leg === 'go' ? `Tới nơi. ${label(net, end.node)} mang địa chỉ ${dst} và chuẩn bị trả lời.` : `${label(net, end.node)} nhận được trả lời. Ping thành công.`, ...wire });
      return { ok: true, steps, misses, hops, at: end.node };
    }
    if (T.kind !== 'router') return stop({ node: end.node, code: 'not-mine', why: `${label(net, end.node)} nhận gói gửi cho ${dst} nhưng không phải chủ địa chỉ, và nó không định tuyến nên bỏ gói.`, fix: x.host ? 'Gateway phải là một router.' : 'Next hop phải là một router.' });
    ttl--;
    cur = end.node;
  }
  return stop({ node: cur, code: 'loop', why: 'Gói đi quá nhiều chặng.', fix: 'Kiểm tra bảng định tuyến.' });
}

/* ---------- Ping hai chiều ---------- */

/** Địa chỉ nguồn khi router hoặc switch tự ping: địa chỉ của giao diện mà gói đi ra. */
export function sourceIp(net: Net, node: string, dst: string): string {
  const x = net.nodes.get(node);
  if (!x) return '0.0.0.0';
  if (x.host) return x.host.ip || '0.0.0.0';
  const r = lookup(x.dev!, dst);
  return (r && findIface(x.dev!, r.route.ifname!)?.ip) ?? '0.0.0.0';
}

export function ping(net: Net, from: string, dst: string, learn: Learn, source?: string): Ping {
  const src = source ?? sourceIp(net, from, dst);
  const notes: string[] = [];
  for (const ip of new Set([src, dst])) { const o = owners(net, ip); if (o.length > 1) notes.push(`Trùng địa chỉ: ${ip} đang đặt trên ${[...new Set(o.map((q) => label(net, q.node)))].join(' và ')}. Kết quả ping không đáng tin cho tới khi sửa.`); }
  const go = send(net, from, src, dst, 'go', learn);
  if (!go.ok) return { ok: false, steps: go.steps, fail: go.fail, phase: 'go', src, dst, misses: go.misses, go, notes };
  if (go.at === from) return { ok: true, steps: go.steps, src, dst, misses: 0, go, notes };
  const back = send(net, go.at!, dst, src, 'back', learn);
  const ok = back.ok && back.at === from;
  return { ok, steps: [...go.steps, ...back.steps], fail: back.fail ?? (ok ? undefined : { node: back.at!, code: 'not-mine', why: 'Gói trả lời về nhầm máy vì trùng địa chỉ.', fix: 'Sửa địa chỉ bị trùng.' }), phase: ok ? undefined : 'back', src, dst, misses: go.misses + back.misses, go, back, notes };
}
