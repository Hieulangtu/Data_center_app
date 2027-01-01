import type { Device, Iface, IfaceV6, Mode } from './device.ts';
import { findIface, parseIfName } from './device.ts';
import { eui64, inPrefix6, isIp6, isLinkLocal, isMulticast6, network6, norm6, parsePrefix6 } from './ip6.ts';
import type { Filter6 } from './ipv6.ts';
import {
  macOf, ospf6Rid, ping6, showOspf6Brief, showOspf6General, showOspf6Interface, showOspf6Neighbor, showV6Brief, showV6Interface, showV6Protocols, showV6Route, v6On,
} from './ipv6.ts';
import { isIp } from './net.ts';

type Handler = (d: Device, t: string[], raw: string) => string | void;
type Add = (modes: Mode[], pattern: string, run: Handler) => void;

/** Lệnh IPv6 và OSPFv3. Chỉ dùng cho router; switch trong phòng lab không có phần này. */
export function registerIpv6(add: Add, ERR: string) {
  const EXEC: Mode[] = ['user', 'priv'];
  const R: Mode[] = ['ospf6', 'ospf6af'];
  const cur = (d: Device): Iface[] => d.ctx.map((n) => findIface(d, n)).filter((i): i is Iface => !!i);
  const ev = (d: Device, e: string) => { d.events.push(`show:${e}`); };
  const router = (d: Device) => d.kind === 'router';
  const v6 = (i: Iface): IfaceV6 => (i.v6 ??= { addrs: [], enabled: false });
  const ONE_PROC = '% Phòng lab chỉ chạy một tiến trình OSPFv3. Xóa tiến trình cũ trước.';
  const ridNote = (d: Device) => (ospf6Rid(d) ? undefined : `%OSPFv3-4-NORTRID: Process OSPFv3-${d.v6.ospf!.pid}-IPv6 could not pick a router-id, please configure manually`);

  /* ---------- EXEC ---------- */
  const doPing = (d: Device, target: string) => {
    if (!router(d)) return ERR;
    const ip = norm6(target);
    const r = ping6(d, ip);
    d.events.push(`ping6:${ip}:${r.ok ? 'ok' : 'fail'}`);
    if (r.ok) d.events.push(`ping6via:${ip}:${r.ifname}`);
    const ask = isLinkLocal(ip) ? `Output Interface: ${r.ifname ?? '(không cổng nào thấy địa chỉ này)'}\n` : '';
    return `${ask}Type escape sequence to abort.\nSending 5, 100-byte ICMP Echos to ${ip}, timeout is 2 seconds:\n${r.ok ? '!!!!!\nSuccess rate is 100 percent (5/5), round-trip min/avg/max = 1/2/4 ms' : '.....\nSuccess rate is 0 percent (0/5)'}`;
  };
  add(EXEC, 'ping <ip6>', (d, t) => doPing(d, t[1]!));
  add(EXEC, 'ping ipv6 <ip6>', (d, t) => doPing(d, t[2]!));

  const show = (pattern: string, event: string, f: (d: Device) => string) => add(EXEC, pattern, (d) => { if (!router(d)) return ERR; ev(d, event); return f(d); });
  const showIf = (pattern: string, event: string, f: (d: Device, i: Iface) => string) => add(EXEC, `${pattern} <rest>`, (d, t) => {
    const nm = parseIfName(t.slice(pattern.split(' ').length));
    const i = nm ? findIface(d, nm) : undefined;
    if (!router(d) || !i) return ERR;
    ev(d, event);
    return f(d, i);
  });
  show('show ipv6 interface brief', 'v6brief', showV6Brief);
  showIf('show ipv6 interface', 'v6int', showV6Interface);
  show('show ipv6 route', 'v6route', (d) => showV6Route(d));
  for (const f of ['ospf', 'static', 'connected'] as Filter6[]) show(`show ipv6 route ${f}`, 'v6route', (d) => showV6Route(d, f));
  show('show ipv6 protocols', 'v6proto', showV6Protocols);
  for (const k of ['show ospfv3', 'show ipv6 ospf']) {
    show(k, 'ospf6gen', showOspf6General);
    show(`${k} neighbor`, 'ospf6nbr', showOspf6Neighbor);
    show(`${k} interface brief`, 'ospf6int', showOspf6Brief);
    showIf(`${k} interface`, 'ospf6int', showOspf6Interface);
  }
  for (const k of ['clear ospfv3 process', 'clear ipv6 ospf process']) add(['priv'], k, () => 'Reset selected OSPFv3 processes? [no]: yes');

  /* ---------- Toàn cục ---------- */
  add(['config'], 'ipv6 unicast-routing', (d) => { if (!router(d)) return ERR; d.v6.routing = true; });
  add(['config'], 'no ipv6 unicast-routing', (d) => { d.v6.routing = false; });

  /** Đọc phần sau tiền tố: [cổng] next-hop [AD]. Tên cổng có thể viết rời ("g 0/1"). */
  const parseNext = (d: Device, rest: string[]): { next: string; ifname?: string; ad: number } | string => {
    const k = rest.findIndex(isIp6);
    if (k < 0) return ERR;
    const next = norm6(rest[k]!);
    const ifname = k > 0 ? parseIfName(rest.slice(0, k)) ?? undefined : undefined;
    if (k > 0 && (!ifname || !findIface(d, ifname))) return ERR;
    const tail = rest.slice(k + 1);
    if (tail.length > 1 || (tail[0] !== undefined && !/^\d+$/.test(tail[0]))) return ERR;
    const ad = tail[0] === undefined ? 1 : Number(tail[0]);
    if (ad < 1 || ad > 254 || isMulticast6(next)) return ERR;
    if (isLinkLocal(next) && !ifname) return '% Interface has to be specified for a link-local nexthop';
    return { next, ...(ifname ? { ifname } : {}), ad };
  };
  const same = (r: Device['v6']['routes'][number], net: string, len: number, n: { next: string; ifname?: string }) => r.net === net && r.len === len && r.next === n.next && r.ifname === n.ifname;
  add(['config'], 'ipv6 route <p6> <rest>', (d, t) => {
    if (!router(d)) return ERR;
    const p = parsePrefix6(t[2]!)!;
    const n = parseNext(d, t.slice(3));
    if (typeof n === 'string') return n;
    const net = network6(p.ip, p.len);
    d.v6.routes = [...d.v6.routes.filter((r) => !same(r, net, p.len, n)), { net, len: p.len, ...n }];
  });
  add(['config'], 'no ipv6 route <p6> <rest>', (d, t) => {
    const p = parsePrefix6(t[3]!)!;
    const n = parseNext(d, t.slice(4));
    if (typeof n === 'string') return n;
    const net = network6(p.ip, p.len);
    if (!d.v6.routes.some((r) => same(r, net, p.len, n))) return '%No matching route to delete';
    d.v6.routes = d.v6.routes.filter((r) => !same(r, net, p.len, n));
  });

  /** Mở tiến trình; trả về chuỗi nếu không được. */
  const ensure = (d: Device, pid: number, style: 'af' | 'classic'): string | undefined => {
    if (!router(d) || pid < 1 || pid > 65535) return ERR;
    if (!d.v6.routing) return '% IPv6 routing not enabled';
    if (d.v6.ospf && d.v6.ospf.pid !== pid) return ONE_PROC;
    d.v6.ospf ??= { pid, style, passive: [], passiveDefault: false, nonPassive: [], refBw: 100 };
    return undefined;
  };
  const enter = (style: 'af' | 'classic') => (d: Device, t: string[]) => {
    const pid = t[t.length - 1]!;
    const bad = ensure(d, Number(pid), style);
    if (bad) return bad;
    d.mode = 'ospf6'; d.ctx = [style];
    return ridNote(d);
  };
  add(['config'], 'router ospfv3 <n>', enter('af'));
  add(['config'], 'ipv6 router ospf <n>', enter('classic'));
  const drop = (d: Device) => { delete d.v6.ospf; for (const i of d.ifaces) if (i.v6) delete i.v6.area; };
  add(['config'], 'no router ospfv3 <n>', drop);
  add(['config'], 'no ipv6 router ospf <n>', drop);

  /* ---------- Trong tiến trình ---------- */
  add(['ospf6'], 'address-family ipv6 unicast', (d) => { if (d.ctx[0] !== 'af') return ERR; d.mode = 'ospf6af'; });
  add(['ospf6'], 'address-family ipv6', (d) => { if (d.ctx[0] !== 'af') return ERR; d.mode = 'ospf6af'; });
  add(['ospf6af'], 'exit-address-family', (d) => { d.mode = 'ospf6'; });
  add(R, 'router-id <ip>', (d, t) => { if (!isIp(t[1]!) || t[1] === '0.0.0.0') return ERR; d.v6.ospf!.rid = t[1]!; });
  add(R, 'no router-id', (d) => { delete d.v6.ospf!.rid; return ridNote(d); });
  add(R, 'auto-cost reference-bandwidth <n>', (d, t) => { const v = Number(t[2]); if (v < 1 || v > 4294967) return ERR; d.v6.ospf!.refBw = v; });
  add(R, 'passive-interface default', (d) => { Object.assign(d.v6.ospf!, { passiveDefault: true, passive: [], nonPassive: [] }); });
  add(R, 'no passive-interface default', (d) => { Object.assign(d.v6.ospf!, { passiveDefault: false, nonPassive: [] }); });
  add(R, 'passive-interface <rest>', (d, t) => {
    const nm = parseIfName(t.slice(1));
    if (!nm || !findIface(d, nm)) return ERR;
    const o = d.v6.ospf!;
    o.nonPassive = o.nonPassive.filter((p) => p !== nm);
    if (!o.passiveDefault && !o.passive.includes(nm)) o.passive.push(nm);
  });
  add(R, 'no passive-interface <rest>', (d, t) => {
    const nm = parseIfName(t.slice(2));
    if (!nm || !findIface(d, nm)) return ERR;
    const o = d.v6.ospf!;
    o.passive = o.passive.filter((p) => p !== nm);
    if (o.passiveDefault && !o.nonPassive.includes(nm)) o.nonPassive.push(nm);
  });

  /* ---------- Giao diện ---------- */
  const addAddr = (d: Device, text: string, eui: boolean): string | void => {
    const p = parsePrefix6(text)!;
    if (!router(d) || isMulticast6(p.ip) || p.len === 0 || (eui && p.len !== 64)) return ERR;
    if (isLinkLocal(p.ip)) return '% Địa chỉ link-local phải gõ không có tiền tố và thêm từ khóa link-local.';
    for (const i of cur(d)) {
      const clash = d.ifaces.find((x) => x !== i && x.v6?.addrs.some((a) => inPrefix6(p.ip, a.ip, a.len) || inPrefix6(a.ip, p.ip, p.len)));
      if (clash) return `% Tiền tố ${network6(p.ip, p.len)}/${p.len} chồng lên địa chỉ của ${clash.name}.`;
      const ip = eui ? eui64(p.ip, macOf(d, i)) : p.ip;
      const v = v6(i);
      v.addrs = [...v.addrs.filter((a) => a.ip !== ip), { ip, len: p.len, ...(eui ? { eui } : {}) }];
    }
  };
  add(['if'], 'ipv6 address <p6>', (d, t) => addAddr(d, t[2]!, false));
  add(['if'], 'ipv6 address <p6> eui-64', (d, t) => addAddr(d, t[2]!, true));
  add(['if'], 'ipv6 address <ip6> link-local', (d, t) => {
    if (!router(d)) return ERR;
    if (!isLinkLocal(t[2]!)) return '% Invalid link-local address';
    for (const i of cur(d)) v6(i).ll = norm6(t[2]!);
  });
  add(['if'], 'no ipv6 address', (d) => { for (const i of cur(d)) if (i.v6) { i.v6.addrs = []; delete i.v6.ll; } });
  add(['if'], 'no ipv6 address <p6>', (d, t) => {
    const p = parsePrefix6(t[3]!)!;
    for (const i of cur(d)) if (i.v6) i.v6.addrs = i.v6.addrs.filter((a) => !(a.len === p.len && a.ip === p.ip));
  });
  add(['if'], 'no ipv6 address <p6> eui-64', (d, t) => {
    const p = parsePrefix6(t[3]!)!;
    for (const i of cur(d)) if (i.v6) i.v6.addrs = i.v6.addrs.filter((a) => !(a.eui && inPrefix6(a.ip, p.ip, p.len)));
  });
  add(['if'], 'no ipv6 address <ip6> link-local', (d) => { for (const i of cur(d)) if (i.v6) delete i.v6.ll; });
  add(['if'], 'ipv6 enable', (d) => { if (!router(d)) return ERR; for (const i of cur(d)) v6(i).enabled = true; });
  add(['if'], 'no ipv6 enable', (d) => { for (const i of cur(d)) if (i.v6) i.v6.enabled = false; });
  add(['if'], 'ipv6 mtu <n>', (d, t) => { const n = Number(t[2]); if (!router(d) || n < 1280 || n > 1500) return ERR; for (const i of cur(d)) v6(i).mtu = n; });
  add(['if'], 'no ipv6 mtu', (d) => { for (const i of cur(d)) if (i.v6) delete i.v6.mtu; });

  const setArea = (style: 'af' | 'classic', pidAt: number, areaAt: number): Handler => (d, t) => {
    if (!cur(d).every(v6On)) return '% OSPFv3: IPV6 is not enabled on this interface';
    const bad = ensure(d, Number(t[pidAt]), style);
    if (bad) return bad;
    for (const i of cur(d)) v6(i).area = Number(t[areaAt]);
    return ridNote(d);
  };
  add(['if'], 'ospfv3 <n> ipv6 area <n>', setArea('af', 1, 4));
  add(['if'], 'ipv6 ospf <n> area <n>', setArea('classic', 2, 4));
  const clearArea: Handler = (d) => { for (const i of cur(d)) if (i.v6) delete i.v6.area; };
  add(['if'], 'no ospfv3 <n> ipv6 area <n>', clearArea);
  add(['if'], 'no ipv6 ospf <n> area <n>', clearArea);

  for (const k of ['ospfv3', 'ipv6 ospf']) {
    for (const net of ['point-to-point', 'broadcast'] as const) add(['if'], `${k} network ${net}`, (d) => { if (!router(d)) return ERR; for (const i of cur(d)) v6(i).net = net; });
    add(['if'], `no ${k} network`, (d) => { for (const i of cur(d)) if (i.v6) delete i.v6.net; });
    for (const [word, key, min, max] of [['cost', 'cost', 1, 65535], ['priority', 'pri', 0, 255], ['hello-interval', 'hello', 1, 65535], ['dead-interval', 'dead', 1, 65535]] as const) {
      add(['if'], `${k} ${word} <n>`, (d, t) => {
        const n = Number(t[t.length - 1]);
        if (!router(d) || n < min || n > max) return ERR;
        for (const i of cur(d)) v6(i)[key] = n;
      });
      add(['if'], `no ${k} ${word}`, (d) => { for (const i of cur(d)) if (i.v6) delete i.v6[key]; });
    }
  }
}
