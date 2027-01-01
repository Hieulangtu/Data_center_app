import { execute, isError } from '../cli/engine.ts';
import { hook } from '../cli/netview.ts';
import { isIp } from '../cli/net.ts';
import { build, macOfIf, noLearn } from './sim.ts';
import type { Learn, Net } from './sim.ts';
import { ping, send, sourceIp } from './trace.ts';
import type { Ping } from './trace.ts';
import { nodeOf, setDev, strip } from './model.ts';
import type { NetState } from './model.ts';

/* Cửa sổ lệnh trên bàn: chạy lệnh của một thiết bị trong bối cảnh cả mạng. */

export interface RunResult { state: NetState; learn: Learn; out: string; ping?: Ping; /** Cấu hình có đổi, không chỉ đổi chế độ dòng lệnh */ changed: boolean }

const IOS_COUNT = 5;

/** Router báo "không tới được" về nơi gửi chỉ khi chính thông báo đó cũng có đường về. */
function unreachableFrom(net: Net, p: Ping, learn: Learn): string | null {
  if (p.phase !== 'go' || p.fail?.code !== 'no-route' || p.go.hops.length === 0) return null;
  const r = p.fail.node;
  const ip = sourceIp(net, r, p.src);
  return send(net, r, ip, p.src, 'back', structuredClone(learn)).ok ? ip : null;
}

function iosPing(net: Net, node: string, ip: string, learn: Learn, source?: string): { out: string; ping: Ping } {
  const p = ping(net, node, ip, learn, source);
  const L = ['Type escape sequence to abort.', `Sending ${IOS_COUNT}, 100-byte ICMP Echos to ${ip}, timeout is 2 seconds:`];
  if (source) L.push(`Packet sent with a source address of ${source}`);
  const lost = Math.min(p.misses, IOS_COUNT - 1);
  const marks = p.ok ? '.'.repeat(lost) + '!'.repeat(IOS_COUNT - lost) : p.fail?.code === 'loop' ? '&&&&&' : unreachableFrom(net, p, learn) ? 'U.U.U' : '.....';
  const good = p.ok ? IOS_COUNT - lost : 0;
  L.push(marks, `Success rate is ${good * 20} percent (${good}/${IOS_COUNT})${good ? ', round-trip min/avg/max = 1/1/4 ms' : ''}`);
  return { out: L.join('\n'), ping: p };
}

/** Các chặng mà traceroute thấy: router nào cũng phải có đường báo về nơi gửi, không thì hiện dấu sao. */
function traceHops(net: Net, node: string, ip: string, learn: Learn): { rows: { n: number; ip: string | null }[]; p: Ping } {
  const p = ping(net, node, ip, learn);
  const rows = p.go.hops.slice(0, 12).map((h, k) => {
    const last = k === p.go.hops.length - 1 && p.go.ok;
    const back = last ? p.ok : send(net, h.node, h.ip ?? '0.0.0.0', p.src, 'back', structuredClone(learn)).ok;
    return { n: k + 1, ip: back ? (last ? ip : h.ip ?? null) : null };
  });
  if (!p.go.ok && p.fail?.code !== 'loop') rows.push({ n: rows.length + 1, ip: null });
  return { rows, p };
}

/* Bàn bản đầu chưa tính các phần này vào đường đi của gói. Nói thẳng để không hiểu nhầm. */
const NOT_YET: [RegExp, string][] = [
  [/^(ip access-group|access-list|ip access-list)/i, 'ACL'], [/^(ip nat)/i, 'NAT'], [/^(ip dhcp|ip helper)/i, 'DHCP'], [/^standby/i, 'HSRP'], [/^router eigrp/i, 'EIGRP'], [/^router bgp/i, 'BGP'],
  [/^(ipv6|router ospfv3|ospfv3)/i, 'IPv6'], [/^(ip vrf|vrf)/i, 'VRF'], [/^interface tu/i, 'đường hầm GRE'], [/^switchport port-security/i, 'port security'],
];
const notYet = (line: string) => NOT_YET.find(([re]) => re.test(line.trim().replace(/^do\s+/i, '')))?.[1];

export function runDev(state: NetState, id: string, line: string, learn0: Learn): RunResult {
  const learn: Learn = structuredClone(learn0);
  const net = build(state, learn);
  const x = net.nodes.get(id)!;
  let p: Ping | undefined;
  hook.net = {
    ping: (ip, source) => { const r = iosPing(net, id, ip, learn, source); p = r.ping; return r.out; },
    trace: (ip) => {
      const r = traceHops(net, id, ip, learn);
      p = r.p;
      return ['Type escape sequence to abort.', `Tracing the route to ${ip}`, ...r.rows.map((h) => `${String(h.n).padStart(3)} ${h.ip ? `${h.ip} 1 msec 1 msec 1 msec` : ' *  *  *'}`), ...(r.p.ok ? [] : ['(dừng ở đây: các chặng sau đều không trả lời)'])].join('\n');
    },
  };
  let r;
  try { r = execute(x.dev!, line); } finally { hook.net = undefined; }
  let out = r.out;
  const before = nodeOf(state, id)!.dev!;
  if (r.dev.events.includes('clear:arp')) delete learn.arp[id];
  if (r.dev.events.includes('clear:mac')) delete learn.macs[id];
  const after = strip(r.dev);
  const part = notYet(line);
  if (/^(do\s+)?ping\s+(ipv6\s+)?[0-9a-f]*:/i.test(line.trim())) out = '% Bàn nối mạng bản này chỉ tính IPv4. Luyện IPv6 ở Ôn tập, Lab mạng.';
  else if (part && !isError(out) && before.mode !== 'user' && before.mode !== 'priv') out += `${out ? '\n' : ''}[Bàn nối mạng] Lệnh được ghi vào cấu hình, nhưng bản này chưa tính ${part} vào đường đi của gói. Luyện phần này ở Ôn tập, Lab mạng.`;
  const cfg = (d: typeof after) => JSON.stringify({ ...d, mode: 0, ctx: 0, events: 0, world: 0, saved: 0, startup: 0, ifaces: d.ifaces.map((i) => ({ ...i, link: 0, peerTrunk: 0 })) });
  // Đổi cấu hình thì bảng MAC và ARP học lại từ đầu, để không giữ thông tin cũ
  const changed = cfg(before) !== cfg(after);
  return { state: setDev(state, id, after), learn: changed ? noLearn() : learn, out, ping: p, changed };
}

const dash = (mac: string) => mac.replace(/\./g, '').match(/../g)!.join('-');

export function runHost(state: NetState, id: string, line: string, learn0: Learn): RunResult {
  const learn: Learn = structuredClone(learn0);
  const net = build(state, learn);
  const h = net.nodes.get(id)!.host!;
  const t = line.trim().split(/\s+/);
  const cmd = (t[0] ?? '').toLowerCase();
  const done = (out: string, p?: Ping): RunResult => ({ state, learn, out, ping: p, changed: false });
  if (!cmd) return done('');
  if (cmd === 'help' || cmd === '?') return done('ping <địa chỉ>      thử tới một địa chỉ\ntracert <địa chỉ>   xem từng chặng router\nipconfig [/all]     xem địa chỉ của máy\narp -a              xem bảng ARP (arp -d để xóa)');
  if (cmd === 'ipconfig') return done(['', 'Ethernet adapter Ethernet0:', '', ...(t[1] === '/all' ? [`   Physical Address. . . . . . . . . : ${dash(macOfIf(net, id, 'eth0'))}`] : []), `   IPv4 Address. . . . . . . . . . . : ${h.ip || '(chưa đặt)'}`, `   Subnet Mask . . . . . . . . . . . : ${h.mask}`, `   Default Gateway . . . . . . . . . : ${h.gw}`].join('\n'));
  if (cmd === 'arp') {
    if (t[1] === '-d') { delete learn.arp[id]; return done(''); }
    if (t[1] !== '-a') return done('Dùng arp -a để xem, arp -d để xóa.');
    const e = learn.arp[id] ?? [];
    return done(e.length ? [`Interface: ${h.ip}`, '  Internet Address      Physical Address      Type', ...e.map((a) => `  ${a.ip.padEnd(22)}${dash(a.mac).padEnd(22)}dynamic`)].join('\n') : 'No ARP Entries Found.');
  }
  if (cmd !== 'ping' && cmd !== 'tracert') return done(`'${t[0]}' không phải lệnh có ở đây. Gõ help để xem các lệnh.`);
  const ip = t[1];
  if (!ip || !isIp(ip)) return done(ip ? `Ping request could not find host ${ip}. Bàn này không có DNS, hãy dùng địa chỉ IP.` : `Thiếu địa chỉ. Ví dụ: ${cmd} 192.168.10.1`);
  if (cmd === 'tracert') {
    const r = traceHops(net, id, ip, learn);
    return done(['', `Tracing route to ${ip} over a maximum of 30 hops`, '', ...r.rows.map((q) => (q.ip ? `${String(q.n).padStart(3)}    <1 ms    <1 ms    <1 ms  ${q.ip}` : `${String(q.n).padStart(3)}     *        *        *     Request timed out.`)), '', r.p.ok ? 'Trace complete.' : '(dừng ở đây: các chặng sau đều không trả lời)'].join('\n'), r.p);
  }
  const p = ping(net, id, ip, learn);
  const L = ['', `Pinging ${ip} with 32 bytes of data:`];
  const code = p.fail?.code;
  const lost = p.ok ? Math.min(p.misses, 3) : 4;
  const ttl = p.ok ? (p.back ? p.back.steps[p.back.steps.length - 1]!.ttl : 128) : 0;
  const atMe = p.phase === 'go' && p.go.at === id;
  const bad = (() => {
    if (code === 'no-ip' || code === 'no-gw' || code === 'gw-outside') return 'PING: transmit failed. General failure.';
    if (atMe) return `Reply from ${h.ip}: Destination host unreachable.`;
    if (code === 'loop' && p.phase === 'go') { const r = p.go.hops[p.go.hops.length - 1]; return `Reply from ${r?.ip}: TTL expired in transit.`; }
    const u = unreachableFrom(net, p, learn);
    return u ? `Reply from ${u}: Destination host unreachable.` : 'Request timed out.';
  })();
  for (let k = 0; k < 4; k++) L.push(k < lost ? (p.ok ? 'Request timed out.' : bad) : `Reply from ${ip}: bytes=32 time<1ms TTL=${ttl}`);
  // Windows tính "Destination host unreachable" là gói đã nhận, nên 0% loss vẫn có thể là hỏng
  const recv = p.ok ? 4 - lost : /^Reply/.test(bad) ? 4 : 0;
  L.push('', `Ping statistics for ${ip}:`, `    Packets: Sent = 4, Received = ${recv}, Lost = ${4 - recv} (${(4 - recv) * 25}% loss)`);
  if (!p.ok && recv) L.push(`(Windows đếm cả thông báo lỗi là "Received". Đọc từng dòng, đừng chỉ nhìn 0% loss.)`);
  return done(L.join('\n'), p);
}
export const runOn = (s: NetState, id: string, line: string, l: Learn): RunResult => (nodeOf(s, id)!.dev ? runDev : runHost)(s, id, line, l);
