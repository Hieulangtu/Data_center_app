import type { Device, Iface, Mode } from './device.ts';
import { SUB_MODES, findIface, isSub, newIface, parseIfName, shortName } from './device.ts';
import { ipToInt, isIp, isMask, maskToPrefix, networkOf } from './net.ts';
import {
  canReach, expandVlans, ifStatus, showAccessLists, showEigrpInterfaces, showEigrpNeighbors, showEigrpTopology, showInterface, showIpIntBrief,
  showIpProtocols, showIpRoute, showIpVrf, showOspfDatabase, showOspfGeneral, showOspfInterface, showOspfInterfaceBrief, showOspfNeighbor,
  showPortSecurity, showRunning, showTrunk, showVlanBrief,
} from './show.ts';
import type { RouteFilter } from './show.ts';
import {
  showBgpAdvertised, showBgpNeighbor, showBgpSummary, showDhcpBinding, showDhcpPool, showInterfacesStatus, showIpBgp, showNatStatistics, showNatTranslations,
  showSpanningTree, showSpanningTreeSummary, showStandby, showStandbyBrief,
} from './extra.ts';

import { registerIpv6 } from './commands6.ts';
import { hook, showArp, showCdp, showCdpDetail, showMacTable } from './netview.ts';

export type Handler = (d: Device, t: string[], raw: string) => string | void;
export interface Spec { modes: Mode[]; pattern: string[]; run: Handler }

const ERR = "% Invalid input detected at '^' marker.";
const EXEC: Mode[] = ['user', 'priv'];
const CFG: Mode[] = ['config'];

const SPECS: Spec[] = [];
function add(modes: Mode[], pattern: string, run: Handler) { SPECS.push({ modes, pattern: pattern.split(' '), run }); }

const curIfaces = (d: Device): Iface[] => d.ctx.map((n) => findIface(d, n)).filter((i): i is Iface => !!i);
const num = (s: string) => Number(s);

function ensureVlan(d: Device, id: number, name?: string) {
  let v = d.vlans.find((x) => x.id === id);
  if (!v) { v = { id, name: name ?? `VLAN${String(id).padStart(4, '0')}` }; d.vlans.push(v); }
  return v;
}

/* ---------- Chế độ EXEC ---------- */

add(['user'], 'enable', (d) => { d.mode = 'priv'; });
add(['priv'], 'disable', (d) => { d.mode = 'user'; });
add(['priv'], 'configure terminal', (d) => { d.mode = 'config'; return 'Enter configuration commands, one per line.  End with CNTL/Z.'; });
add(EXEC, 'terminal length <n>', () => {});
add(['priv'], 'reload', () => '% Lệnh reload bị tắt trong phòng lab.');
add(['priv'], 'write memory', (d) => { d.saved = true; d.startup = showRunning(d); return 'Building configuration...\n[OK]'; });
add(['priv'], 'write', (d) => { d.saved = true; d.startup = showRunning(d); return 'Building configuration...\n[OK]'; });
add(['priv'], 'copy running-config startup-config', (d) => { d.saved = true; d.startup = showRunning(d); return 'Destination filename [startup-config]?\nBuilding configuration...\n[OK]'; });

/* Chỉ có trên bàn nối mạng: cần thiết bị thật ở đầu kia */
const onBoard = (run: Handler): Handler => (d, t, raw) => (d.world.net ? run(d, t, raw) : '% Lệnh này chỉ có trên Bàn nối mạng (mục Thực hành), nơi có nhiều thiết bị thật sự nối với nhau.');
add(EXEC, 'ping <ip> source <rest>', onBoard((d, t) => {
  const arg = t.slice(3);
  const i = arg.length === 1 && isIp(arg[0]!) ? d.ifaces.find((x) => x.ip === arg[0]) : findIface(d, parseIfName(arg) ?? '');
  if (!i?.ip || ifStatus(d, i).proto !== 'up') return '% Invalid source. Must use same-VRF IP address or full interface name without spaces (e.g. Serial0/1)';
  return hook.net?.ping(t[1]!, i.ip);
}));
add(EXEC, 'traceroute <ip>', onBoard((_d, t) => hook.net?.trace(t[1]!)));
add(EXEC, 'show cdp neighbors', onBoard((d) => showCdp(d)));
add(EXEC, 'show cdp neighbors detail', onBoard((d) => showCdpDetail(d)));
add(EXEC, 'show ip arp', onBoard((d) => showArp(d, (i) => ifStatus(d, i).proto === 'up')));
add(EXEC, 'show arp', onBoard((d) => showArp(d, (i) => ifStatus(d, i).proto === 'up')));
add(EXEC, 'show mac address-table', onBoard((d) => (d.kind === 'switch' ? showMacTable(d) : ERR)));
add(['priv'], 'clear arp-cache', onBoard((d) => { d.events.push('clear:arp'); }));
add(['priv'], 'clear mac address-table dynamic', onBoard((d) => { if (d.kind !== 'switch') return ERR; d.events.push('clear:mac'); }));

add(EXEC, 'ping <ip>', (d, t) => {
  if (d.world.net && hook.net) return hook.net.ping(t[1]!);
  const ok = canReach(d, t[1]!);
  d.events.push(`ping:${t[1]}:${ok ? 'ok' : 'fail'}`);
  return ok
    ? `Type escape sequence to abort.\nSending 5, 100-byte ICMP Echos to ${t[1]}, timeout is 2 seconds:\n!!!!!\nSuccess rate is 100 percent (5/5), round-trip min/avg/max = 1/2/4 ms`
    : `Type escape sequence to abort.\nSending 5, 100-byte ICMP Echos to ${t[1]}, timeout is 2 seconds:\n.....\nSuccess rate is 0 percent (0/5)`;
});

const ev = (d: Device, name: string) => { d.events.push(`show:${name}`); };

add(EXEC, 'show running-config', (d) => { ev(d, 'run'); return showRunning(d); });
add(EXEC, 'show startup-config', (d) => d.startup ?? 'startup-config is not present');
add(EXEC, 'show ip interface brief', (d) => { ev(d, 'ipbrief'); return showIpIntBrief(d); });
add(EXEC, 'show interfaces trunk', (d) => { ev(d, 'trunk'); return showTrunk(d); });
add(EXEC, 'show interfaces <rest>', (d, t) => {
  const nm = parseIfName(t.slice(2));
  const i = nm ? findIface(d, nm) : undefined;
  if (!i) return ERR;
  if (i.name.startsWith('Tunnel')) ev(d, 'tunnel');
  return showInterface(d, i);
});
add(EXEC, 'show vlan brief', (d) => { ev(d, 'vlan'); return showVlanBrief(d); });
add(EXEC, 'show vlan', (d) => { ev(d, 'vlan'); return showVlanBrief(d); });
add(EXEC, 'show ip route', (d) => { ev(d, 'route'); return showIpRoute(d); });
add(EXEC, 'show ip ospf neighbor', (d) => { ev(d, 'ospfnbr'); return showOspfNeighbor(d); });
add(EXEC, 'show ip protocols', (d) => showIpProtocols(d));
add(EXEC, 'show ip ospf', (d) => { ev(d, 'ospfgen'); return showOspfGeneral(d); });
add(EXEC, 'show ip ospf interface brief', (d) => { ev(d, 'ospfint'); return showOspfInterfaceBrief(d); });
add(EXEC, 'show ip ospf interface <rest>', (d, t) => {
  const nm = parseIfName(t.slice(4));
  const i = nm ? findIface(d, nm) : undefined;
  if (!i) return ERR;
  ev(d, 'ospfint');
  return showOspfInterface(d, i);
});
add(EXEC, 'show ip ospf database', (d) => { ev(d, 'ospfdb'); return showOspfDatabase(d); });
add(EXEC, 'show ip eigrp neighbors', (d) => { ev(d, 'eigrpnbr'); return showEigrpNeighbors(d); });
add(EXEC, 'show ip eigrp topology', (d) => { ev(d, 'eigrptopo'); return showEigrpTopology(d); });
add(EXEC, 'show ip eigrp interfaces', (d) => { ev(d, 'eigrpint'); return showEigrpInterfaces(d); });
add(EXEC, 'show ip vrf', (d) => { ev(d, 'vrf'); return showIpVrf(d); });
add(EXEC, 'show vrf', (d) => { ev(d, 'vrf'); return showIpVrf(d); });
add(EXEC, 'show ip route vrf <name>', (d, t) => {
  if (!d.vrfs.some((v) => v.name === t[4])) return `% IP routing table ${t[4]} does not exist`;
  d.events.push(`show:routevrf:${t[4]}`);
  return showIpRoute(d, t[4]);
});
add(EXEC, 'show ip route <word>', (d, t) => {
  if (t[3]!.toLowerCase() === 'vrf') return '% Incomplete command.';
  const map: Record<string, RouteFilter> = { ospf: 'ospf', eigrp: 'eigrp', static: 'static', connected: 'connected', bgp: 'bgp' };
  const f = map[t[3]!.toLowerCase()];
  if (!f) return ERR;
  ev(d, 'route');
  return showIpRoute(d, undefined, f);
});
add(['priv'], 'clear ip ospf process', (d) => { d.world.drSnapshot = undefined; d.events.push('clear:ospf'); return 'Reset ALL OSPF processes? [yes/no]: yes'; });
add(['priv'], 'clear ip ospf <n> process', (d) => { d.world.drSnapshot = undefined; d.events.push('clear:ospf'); return 'Reset OSPF process? [yes/no]: yes'; });
add(EXEC, 'ping vrf <name> <ip>', (d, t) => {
  if (!d.vrfs.some((v) => v.name === t[2])) return `% VRF ${t[2]} does not exist`;
  const ok = canReach(d, t[3]!, t[2]);
  d.events.push(`pingv:${t[2]}:${t[3]}:${ok ? 'ok' : 'fail'}`);
  return ok
    ? `Type escape sequence to abort.\nSending 5, 100-byte ICMP Echos to ${t[3]}, timeout is 2 seconds:\n!!!!!\nSuccess rate is 100 percent (5/5), round-trip min/avg/max = 1/2/4 ms`
    : `Type escape sequence to abort.\nSending 5, 100-byte ICMP Echos to ${t[3]}, timeout is 2 seconds:\n.....\nSuccess rate is 0 percent (0/5)`;
});
add(EXEC, 'show access-lists', (d) => { ev(d, 'acl'); return showAccessLists(d); });
add(EXEC, 'show port-security', (d) => { ev(d, 'portsec'); return showPortSecurity(d); });
add(EXEC, 'show ip ssh', (d) => (d.rsa ? `SSH Enabled - version ${d.sshVersion === 2 ? '2.0' : '1.99'}` : 'SSH Disabled - version 1.99\n%Please create RSA keys to enable SSH.'));
add(EXEC, 'show version', (d) => `Cisco IOS Software (mô phỏng), Version 15.2\n${d.hostname} uptime is 1 hour, 2 minutes`);

/* ---------- Cấu hình toàn cục ---------- */

add(CFG, 'hostname <name>', (d, t) => { d.hostname = t[1]!; });
add(CFG, 'enable secret <word>', (d, t) => { d.enableSecret = t[2]!; });
add(CFG, 'enable password <word>', (d, t) => { d.enablePassword = t[2]!; });
add(CFG, 'no enable secret', (d) => { delete d.enableSecret; });
add(CFG, 'service password-encryption', (d) => { d.passEnc = true; });
add(CFG, 'no service password-encryption', (d) => { d.passEnc = false; });
add(CFG, 'banner motd <rest>', (d, _t, raw) => {
  const body = raw.replace(/^\s*banner\s+motd\s+/i, '');
  const delim = body[0]!;
  const end = body.indexOf(delim, 1);
  d.banner = (end > 0 ? body.slice(1, end) : body.slice(1)).trim();
});
add(CFG, 'no banner motd', (d) => { delete d.banner; });
add(CFG, 'ip domain-name <name>', (d, t) => { d.domain = t[2]!; });
add(CFG, 'ip domain name <name>', (d, t) => { d.domain = t[3]!; });
add(CFG, 'username <name> secret <word>', (d, t) => { d.users = d.users.filter((u) => u.name !== t[1]); d.users.push({ name: t[1]!, secret: t[3]! }); });
add(CFG, 'username <name> password <word>', (d, t) => { d.users = d.users.filter((u) => u.name !== t[1]); d.users.push({ name: t[1]!, secret: t[3]! }); });
add(CFG, 'username <name> privilege <n> secret <word>', (d, t) => { d.users = d.users.filter((u) => u.name !== t[1]); d.users.push({ name: t[1]!, secret: t[5]! }); });
add(CFG, 'no username <name>', (d, t) => { d.users = d.users.filter((u) => u.name !== t[2]); });
add(CFG, 'crypto key generate rsa', (d) => {
  if (!d.domain) return '% Please define a domain-name first.';
  d.rsa = true;
  return 'The name for the keys will be: ' + d.hostname + '.' + d.domain + '\n% The key modulus size is 1024 bits\n% Generating 1024 bit RSA keys, keys will be non-exportable...[OK]';
});
add(CFG, 'crypto key generate rsa modulus <n>', (d, t) => {
  if (!d.domain) return '% Please define a domain-name first.';
  d.rsa = true;
  return `The name for the keys will be: ${d.hostname}.${d.domain}\n% The key modulus size is ${t[5]} bits\n% Generating ${t[5]} bit RSA keys, keys will be non-exportable...[OK]`;
});
add(CFG, 'ip ssh version <n>', (d, t) => { const v = num(t[3]!); if (v !== 1 && v !== 2) return ERR; d.sshVersion = v; });

add(CFG, 'interface <rest>', (d, t) => {
  if (t[1]!.toLowerCase().startsWith('r') && t.length > 2) return enterRange(d, t.slice(2));
  const nm = parseIfName(t.slice(1));
  if (!nm) return ERR;
  let i = findIface(d, nm);
  if (!i && nm.startsWith('Vlan') && d.kind === 'switch') { i = newIface(nm, 'switch'); d.ifaces.push(i); }
  if (!i && (nm.startsWith('Loopback') || nm.startsWith('Tunnel')) && d.kind === 'router') { i = newIface(nm, 'router'); i.shutdown = false; i.link = true; d.ifaces.push(i); }
  // Giao diện con: cổng cha phải có thật
  const sub = /^(GigabitEthernet\d+\/\d+)\.(\d+)$/.exec(nm);
  if (!i && sub && d.kind === 'router' && findIface(d, sub[1]!)) {
    i = newIface(nm, 'router'); i.shutdown = false; i.link = true;
    let at = d.ifaces.findIndex((x) => x.name === sub[1]) + 1;
    while (d.ifaces[at]?.name.startsWith(sub[1]! + '.') && Number(d.ifaces[at]!.name.split('.')[1]) < Number(sub[2])) at++;
    d.ifaces.splice(at, 0, i);
  }
  if (!i) return ERR;
  d.mode = 'if'; d.ctx = [i.name];
});
add(CFG, 'no interface <rest>', (d, t) => {
  const nm = parseIfName(t.slice(2));
  const i = nm ? findIface(d, nm) : undefined;
  if (!i) return ERR;
  if (/Ethernet/.test(i.name) && !isSub(i)) return '% Removal of physical interfaces is not permitted';
  d.ifaces = d.ifaces.filter((x) => x !== i);
});
function setDot1q(d: Device, t: string[], native: boolean): string | void {
  const v = num(t[2]!);
  const list = curIfaces(d);
  if (v < 1 || v > 4094 || !list.every(isSub)) return ERR;
  for (const i of list) {
    const dup = d.ifaces.find((x) => x !== i && x.dot1q === v && x.name.split('.')[0] === i.name.split('.')[0]);
    if (dup) return `%Configuration of multiple subinterfaces of the same main\n interface with the same VID (${v}) is not permitted.\n This VID is already configured on ${dup.name}.`;
    i.dot1q = v;
    if (native) i.dot1qNative = true; else delete i.dot1qNative;
  }
}
add(['if'], 'encapsulation dot1q <n>', (d, t) => setDot1q(d, t, false));
add(['if'], 'encapsulation dot1q <n> native', (d, t) => setDot1q(d, t, true));

function enterRange(d: Device, t: string[]): string | void {
  // dạng: fa0/1 - 4  hoặc  fa0/1 - fa0/4
  const joined = t.join(' ');
  const m = /^(\S+)\s*-\s*(\S+)$/.exec(joined);
  if (!m) return ERR;
  const startName = parseIfName([m[1]!]);
  if (!startName) return ERR;
  const sm = /^(\D+\d+\/)(\d+)$/.exec(startName);
  if (!sm) return ERR;
  const endNum = /^\d+$/.test(m[2]!) ? num(m[2]!) : num((/(\d+)$/.exec(m[2]!) ?? [])[1] ?? 'NaN');
  const from = num(sm[2]!);
  if (Number.isNaN(endNum) || endNum < from) return ERR;
  const names: string[] = [];
  for (let k = from; k <= endNum; k++) { const nm = sm[1]! + k; if (!findIface(d, nm)) return ERR; names.push(nm); }
  d.mode = 'if'; d.ctx = names;
}

add(CFG, 'vlan <n>', (d, t) => {
  const id = num(t[1]!);
  if (id < 1 || id > 4094 || d.kind !== 'switch') return ERR;
  ensureVlan(d, id); d.mode = 'vlan'; d.ctx = [String(id)];
});
add(CFG, 'no vlan <n>', (d, t) => { d.vlans = d.vlans.filter((v) => v.id !== num(t[2]!) || v.id === 1); for (const i of d.ifaces) if (i.vlan === num(t[2]!)) i.vlan = 1; });

function addRoute(d: Device, t: string[], ad: number) {
  d.events = d.events.filter((e) => e !== 'show:route');
  d.routes = d.routes.filter((r) => !(r.net === t[2] && r.mask === t[3] && r.next === t[4]));
  d.routes.push({ net: networkOf(t[2]!, t[3]!), mask: t[3]!, next: t[4]!, ad });
}
add(CFG, 'ip route <ip> <mask> <ip>', (d, t) => { addRoute(d, t, 1); });
add(CFG, 'ip route <ip> <mask> <ip> <n>', (d, t) => { addRoute(d, t, num(t[5]!)); });
add(CFG, 'no ip route <ip> <mask> <ip>', (d, t) => { d.routes = d.routes.filter((r) => !(r.net === networkOf(t[3]!, t[4]!) && r.mask === t[4] && r.next === t[5])); });
add(CFG, 'ip default-gateway <ip>', (d, t) => { if (d.kind !== 'switch') return ERR; d.defaultGateway = t[2]!; });
add(CFG, 'no ip default-gateway', (d) => { delete d.defaultGateway; });

add(CFG, 'router ospf <n>', (d, t) => {
  if (d.kind !== 'router') return ERR;
  if (!d.ospf) d.ospf = { pid: num(t[2]!), nets: [], passive: [], defaultOriginate: false, passiveDefault: false, nonPassive: [], refBw: 100, stubAreas: [] };
  d.mode = 'ospf'; d.ctx = [t[2]!];
});
add(CFG, 'no router ospf <n>', (d) => { delete d.ospf; });
add(CFG, 'router eigrp <n>', (d, t) => {
  if (d.kind !== 'router') return ERR;
  if (!d.eigrp) d.eigrp = { as: num(t[2]!), nets: [], passive: [], autoSummary: true, variance: 1, maxPaths: 4 };
  else if (d.eigrp.as !== num(t[2]!)) return '% Chỉ cấu hình một AS EIGRP trong phòng lab. Xóa bằng "no router eigrp <số>" trước.';
  d.mode = 'eigrp'; d.ctx = [t[2]!];
});
add(CFG, 'no router eigrp <n>', (d) => { delete d.eigrp; });

function enterVrf(d: Device, name: string, style: 'ip' | 'definition') {
  if (!d.vrfs.some((v) => v.name === name)) d.vrfs.push({ name, style });
  d.mode = 'vrf'; d.ctx = [name];
}
add(CFG, 'ip vrf <name>', (d, t) => { if (d.kind !== 'router') return ERR; enterVrf(d, t[2]!, 'ip'); });
add(CFG, 'vrf definition <name>', (d, t) => { if (d.kind !== 'router') return ERR; enterVrf(d, t[2]!, 'definition'); });
add(CFG, 'no ip vrf <name>', (d, t) => { d.vrfs = d.vrfs.filter((v) => v.name !== t[3]); d.routes = d.routes.filter((r) => r.vrf !== t[3]); for (const i of d.ifaces) if (i.vrf === t[3]) { delete i.vrf; delete i.ip; delete i.mask; } });
add(CFG, 'no vrf definition <name>', (d, t) => { d.vrfs = d.vrfs.filter((v) => v.name !== t[3]); d.routes = d.routes.filter((r) => r.vrf !== t[3]); for (const i of d.ifaces) if (i.vrf === t[3]) { delete i.vrf; delete i.ip; delete i.mask; } });
add(['vrf'], 'rd <word>', (d, t) => {
  if (!/^[\w.]+:\d+$/.test(t[1]!)) return ERR;
  const v = d.vrfs.find((x) => x.name === d.ctx[0]);
  if (v) v.rd = t[1]!;
});
add(['vrf', 'vrfaf'], 'route-target <rest>', () => {});
add(['vrf'], 'address-family ipv4', (d) => { d.mode = 'vrfaf'; });
add(['vrfaf'], 'exit-address-family', (d) => { d.mode = 'vrf'; });

function addVrfRoute(d: Device, t: string[], ad: number) {
  d.events = d.events.filter((e) => e !== 'show:route');
  const vrf = t[3]!;
  d.routes = d.routes.filter((r) => !(r.vrf === vrf && r.net === t[4] && r.mask === t[5] && r.next === t[6]));
  d.routes.push({ net: networkOf(t[4]!, t[5]!), mask: t[5]!, next: t[6]!, ad, vrf });
}
add(CFG, 'ip route vrf <name> <ip> <mask> <ip>', (d, t) => { if (!d.vrfs.some((v) => v.name === t[3])) return `% VRF ${t[3]} does not exist`; addVrfRoute(d, t, 1); });
add(CFG, 'ip route vrf <name> <ip> <mask> <ip> <n>', (d, t) => { if (!d.vrfs.some((v) => v.name === t[3])) return `% VRF ${t[3]} does not exist`; addVrfRoute(d, t, num(t[7]!)); });
add(CFG, 'no ip route vrf <name> <ip> <mask> <ip>', (d, t) => { d.routes = d.routes.filter((r) => !(r.vrf === t[4] && r.net === networkOf(t[5]!, t[6]!) && r.mask === t[6] && r.next === t[7])); });

add(CFG, 'line vty <n> <n>', (d) => { d.mode = 'line'; d.ctx = ['vty']; });
add(CFG, 'line console <n>', (d) => { d.mode = 'line'; d.ctx = ['console']; });

add(CFG, 'access-list <n> <rest>', (d, t) => {
  const id = num(t[1]!);
  const kind = (id >= 1 && id <= 99) || (id >= 1300 && id <= 1999) ? 'standard' : (id >= 100 && id <= 199) || (id >= 2000 && id <= 2699) ? 'extended' : null;
  if (!kind) return ERR;
  const rule = t.slice(2).join(' ');
  if (!/^(permit|deny|remark)\b/.test(rule)) return ERR;
  let a = d.acls.find((x) => x.name === t[1]);
  if (!a) { a = { name: t[1]!, kind, rules: [] }; d.acls.push(a); }
  a.rules.push(rule);
});
add(CFG, 'ip access-list standard <name>', (d, t) => { enterAcl(d, t[3]!, 'standard'); });
add(CFG, 'ip access-list extended <name>', (d, t) => { enterAcl(d, t[3]!, 'extended'); });
add(CFG, 'no access-list <n>', (d, t) => { d.acls = d.acls.filter((a) => a.name !== t[2]); });
add(CFG, 'no ip access-list <word> <name>', (d, t) => { d.acls = d.acls.filter((a) => a.name !== t[4]); });
function enterAcl(d: Device, name: string, kind: 'standard' | 'extended') {
  let a = d.acls.find((x) => x.name === name);
  if (!a) { a = { name, kind, rules: [] }; d.acls.push(a); }
  d.mode = 'acl'; d.ctx = [name];
}

/* ---------- Giao diện ---------- */

add(['if'], 'ip address <ip> <mask>', (d, t) => {
  if (!isMask(t[3]!) ) return ERR;
  if (curIfaces(d).some((i) => isSub(i) && !i.dot1q)) return '% Configuring IP routing on a LAN subinterface is only allowed if that\nsubinterface is already configured as part of an IEEE 802.10, IEEE 802.1Q,\nor ISL vLAN.';
  const n = ipToInt(t[2]!)!;
  const prefix = maskToPrefix(t[3]!);
  const hostBits = (n & ~(ipToInt(t[3]!) ?? 0)) >>> 0;
  if (prefix < 31 && (hostBits === 0 || hostBits === ((~(ipToInt(t[3]!) ?? 0)) >>> 0))) return '% Bad mask ' + t[3] + ' for address ' + t[2];
  for (const i of curIfaces(d)) { i.ip = t[2]!; i.mask = t[3]!; }
});
add(['if'], 'no ip address', (d) => { for (const i of curIfaces(d)) { delete i.ip; delete i.mask; } });
add(['if'], 'shutdown', (d) => { for (const i of curIfaces(d)) i.shutdown = true; });
add(['if'], 'no shutdown', (d) => { for (const i of curIfaces(d)) i.shutdown = false; });
add(['if'], 'description <rest>', (d, t) => { for (const i of curIfaces(d)) i.desc = t.slice(1).join(' '); });
add(['if'], 'no description', (d) => { for (const i of curIfaces(d)) delete i.desc; });
add(['if'], 'ip vrf forwarding <name>', (d, t) => setVrf(d, t[3]!));
add(['if'], 'vrf forwarding <name>', (d, t) => setVrf(d, t[2]!));
add(['if'], 'no ip vrf forwarding', (d) => { for (const i of curIfaces(d)) { delete i.vrf; delete i.ip; delete i.mask; } });
add(['if'], 'no vrf forwarding', (d) => { for (const i of curIfaces(d)) { delete i.vrf; delete i.ip; delete i.mask; } });
function setVrf(d: Device, name: string): string | void {
  if (d.kind !== 'router') return ERR;
  if (!d.vrfs.some((v) => v.name === name)) return `% VRF ${name} not configured`;
  const msgs: string[] = [];
  for (const i of curIfaces(d)) {
    if (i.vrf !== name && i.ip) msgs.push(`% Interface ${i.name} IPv4 disabled and address(es) removed due to enabling VRF ${name}`);
    if (i.vrf !== name) { delete i.ip; delete i.mask; }
    i.vrf = name;
  }
  return msgs.length ? msgs.join('\n') : undefined;
}

add(['if'], 'ip ospf priority <n>', (d, t) => { const v = num(t[3]!); if (v > 255) return ERR; for (const i of curIfaces(d)) i.ospfPri = v; });
add(['if'], 'ip ospf cost <n>', (d, t) => { const v = num(t[3]!); if (v < 1 || v > 65535) return ERR; for (const i of curIfaces(d)) i.ospfCost = v; });
add(['if'], 'ip ospf hello-interval <n>', (d, t) => { const v = num(t[3]!); if (v < 1 || v > 65535) return ERR; for (const i of curIfaces(d)) i.ospfHello = v; });
add(['if'], 'ip ospf dead-interval <n>', (d, t) => { const v = num(t[3]!); if (v < 1 || v > 65535) return ERR; for (const i of curIfaces(d)) i.ospfDead = v; });
add(['if'], 'ip ospf network point-to-point', (d) => { for (const i of curIfaces(d)) i.ospfNet = 'point-to-point'; });
add(['if'], 'ip ospf network broadcast', (d) => { for (const i of curIfaces(d)) i.ospfNet = 'broadcast'; });
add(['if'], 'no ip ospf priority', (d) => { for (const i of curIfaces(d)) delete i.ospfPri; });
add(['if'], 'no ip ospf cost', (d) => { for (const i of curIfaces(d)) delete i.ospfCost; });
add(['if'], 'no ip ospf hello-interval', (d) => { for (const i of curIfaces(d)) delete i.ospfHello; });
add(['if'], 'no ip ospf dead-interval', (d) => { for (const i of curIfaces(d)) delete i.ospfDead; });
add(['if'], 'no ip ospf network', (d) => { for (const i of curIfaces(d)) delete i.ospfNet; });

const tunOnly = (d: Device) => curIfaces(d).every((i) => i.name.startsWith('Tunnel'));
add(['if'], 'tunnel source <rest>', (d, t) => {
  if (!tunOnly(d)) return ERR;
  const arg = t.slice(2);
  let src: string;
  if (arg.length === 1 && isIp(arg[0]!)) src = arg[0]!;
  else {
    const nm = parseIfName(arg);
    if (!nm || !findIface(d, nm) || nm.startsWith('Tunnel')) return ERR;
    src = nm;
  }
  for (const i of curIfaces(d)) i.tun = { ...i.tun, source: src };
});
add(['if'], 'tunnel destination <ip>', (d, t) => { if (!tunOnly(d)) return ERR; for (const i of curIfaces(d)) i.tun = { ...i.tun, dest: t[2]! }; });
add(['if'], 'tunnel mode gre ip', (d) => { if (!tunOnly(d)) return ERR; });
add(['if'], 'keepalive <n> <n>', (d) => { if (!tunOnly(d)) return ERR; });
add(['if'], 'ip mtu <n>', (d, t) => { const v = num(t[2]!); if (d.kind !== 'router' || v < 68 || v > 17916) return ERR; for (const i of curIfaces(d)) i.ipMtu = v; });
add(['if'], 'no ip mtu', (d) => { for (const i of curIfaces(d)) delete i.ipMtu; });
add(['if'], 'ip tcp adjust-mss <n>', (d, t) => { const v = num(t[3]!); if (d.kind !== 'router' || v < 500 || v > 1460) return ERR; for (const i of curIfaces(d)) i.mss = v; });
add(['if'], 'no ip tcp adjust-mss', (d) => { for (const i of curIfaces(d)) delete i.mss; });
add(['if'], 'speed <word>', () => {});
add(['if'], 'duplex <word>', () => {});

function swOnly(d: Device): boolean { return d.kind === 'switch' && curIfaces(d).every((i) => !i.name.startsWith('Vlan')); }
add(['if'], 'switchport mode access', (d) => { if (!swOnly(d)) return ERR; for (const i of curIfaces(d)) i.swMode = 'access'; });
add(['if'], 'switchport mode trunk', (d) => { if (!swOnly(d)) return ERR; for (const i of curIfaces(d)) i.swMode = 'trunk'; });
add(['if'], 'switchport access vlan <n>', (d, t) => {
  if (!swOnly(d)) return ERR;
  const id = num(t[3]!);
  if (id < 1 || id > 4094) return ERR;
  const existed = d.vlans.some((v) => v.id === id);
  ensureVlan(d, id);
  for (const i of curIfaces(d)) i.vlan = id;
  return existed ? undefined : `% Access VLAN does not exist. Creating vlan ${id}`;
});
add(['if'], 'switchport trunk allowed vlan <rest>', (d, t) => {
  if (!swOnly(d)) return ERR;
  const spec = t.slice(4);
  for (const i of curIfaces(d)) {
    if (spec[0] === 'all') i.trunkVlans = 'all';
    else if (spec[0] === 'add' && spec[1]) i.trunkVlans = i.trunkVlans === 'all' ? 'all' : compact([...expandVlans(i.trunkVlans), ...expandVlans(spec[1])]);
    else if (spec[0] === 'remove' && spec[1]) i.trunkVlans = compact((i.trunkVlans === 'all' ? Array.from({ length: 4094 }, (_, k) => k + 1) : expandVlans(i.trunkVlans)).filter((v) => !expandVlans(spec[1]!).includes(v)));
    else if (/^[\d,-]+$/.test(spec[0] ?? '')) i.trunkVlans = compact(expandVlans(spec[0]!));
    else return ERR;
  }
});
function compact(list: number[]): string {
  const s = [...new Set(list)].sort((a, b) => a - b);
  const out: string[] = [];
  for (let k = 0; k < s.length; k++) {
    let e = k;
    while (e + 1 < s.length && s[e + 1] === s[e]! + 1) e++;
    out.push(e > k + 1 ? `${s[k]}-${s[e]}` : e === k + 1 ? `${s[k]},${s[e]}` : String(s[k]));
    k = e;
  }
  return out.join(',');
}
add(['if'], 'switchport trunk native vlan <n>', (d, t) => { if (!swOnly(d)) return ERR; for (const i of curIfaces(d)) i.nativeVlan = num(t[4]!); });
add(['if'], 'switchport port-security', (d) => { if (!swOnly(d)) return ERR; for (const i of curIfaces(d)) { if (i.swMode !== 'access') return '% Command rejected: Interface ' + shortName(i.name) + ' is not an access port.'; i.ps.enabled = true; } });
add(['if'], 'switchport port-security maximum <n>', (d, t) => { for (const i of curIfaces(d)) i.ps.max = num(t[3]!); });
add(['if'], 'switchport port-security violation shutdown', (d) => { for (const i of curIfaces(d)) i.ps.violation = 'shutdown'; });
add(['if'], 'switchport port-security violation restrict', (d) => { for (const i of curIfaces(d)) i.ps.violation = 'restrict'; });
add(['if'], 'switchport port-security violation protect', (d) => { for (const i of curIfaces(d)) i.ps.violation = 'protect'; });
add(['if'], 'switchport port-security mac-address sticky', (d) => { for (const i of curIfaces(d)) i.ps.sticky = true; });
add(['if'], 'no switchport port-security', (d) => { for (const i of curIfaces(d)) i.ps.enabled = false; });
add(['if'], 'ip access-group <name> in', (d, t) => { if (d.kind !== 'router') return ERR; for (const i of curIfaces(d)) i.aclIn = t[2]!; });
add(['if'], 'ip access-group <name> out', (d, t) => { if (d.kind !== 'router') return ERR; for (const i of curIfaces(d)) i.aclOut = t[2]!; });
add(['if'], 'no ip access-group <name> in', (d) => { for (const i of curIfaces(d)) delete i.aclIn; });
add(['if'], 'no ip access-group <name> out', (d) => { for (const i of curIfaces(d)) delete i.aclOut; });

/* ---------- Line, OSPF, VLAN, ACL ---------- */

const lineCfg = (d: Device) => (d.ctx[0] === 'console' ? d.console : d.vty);
add(['line'], 'password <word>', (d, t) => { lineCfg(d).password = t[1]!; });
add(['line'], 'login', (d) => { lineCfg(d).login = 'plain'; });
add(['line'], 'login local', (d) => { lineCfg(d).login = 'local'; });
add(['line'], 'no login', (d) => { delete lineCfg(d).login; });
add(['line'], 'transport input <word>', (d, t) => { if (!['ssh', 'telnet', 'all', 'none'].includes(t[2]!)) return ERR; lineCfg(d).transport = t[2]!; });
add(['line'], 'exec-timeout <n> <n>', () => {});
add(['line'], 'logging synchronous', () => {});

add(['ospf'], 'router-id <ip>', (d, t) => { d.ospf!.routerId = t[1]!; });
add(['ospf'], 'network <ip> <wild> area <n>', (d, t) => {
  const o = d.ospf!;
  o.nets = o.nets.filter((n) => !(n.net === t[1] && n.wild === t[2]));
  o.nets.push({ net: t[1]!, wild: t[2]!, area: num(t[4]!) });
});
add(['ospf'], 'no network <ip> <wild> area <n>', (d, t) => { d.ospf!.nets = d.ospf!.nets.filter((n) => !(n.net === t[2] && n.wild === t[3])); });
add(['ospf'], 'passive-interface default', (d) => { d.ospf!.passiveDefault = true; d.ospf!.passive = []; d.ospf!.nonPassive = []; });
add(['ospf'], 'no passive-interface default', (d) => { d.ospf!.passiveDefault = false; d.ospf!.nonPassive = []; });
add(['ospf'], 'passive-interface <rest>', (d, t) => {
  const nm = parseIfName(t.slice(1));
  if (!nm || !findIface(d, nm)) return ERR;
  const o = d.ospf!;
  o.nonPassive = o.nonPassive.filter((p) => p !== nm);
  if (!o.passive.includes(nm)) o.passive.push(nm);
});
add(['ospf'], 'no passive-interface <rest>', (d, t) => {
  const nm = parseIfName(t.slice(2));
  if (!nm || !findIface(d, nm)) return ERR;
  const o = d.ospf!;
  o.passive = o.passive.filter((p) => p !== nm);
  if (o.passiveDefault && !o.nonPassive.includes(nm)) o.nonPassive.push(nm);
});
add(['ospf'], 'auto-cost reference-bandwidth <n>', (d, t) => { const v = num(t[2]!); if (v < 1 || v > 4294967) return ERR; d.ospf!.refBw = v; return '% OSPF: Reference bandwidth is changed.\n        Please ensure reference bandwidth is consistent across all routers.'; });
add(['ospf'], 'area <n> stub', (d, t) => { const a = num(t[1]!); if (a === 0) return '% OSPF: Backbone area cannot be configured as stub area'; if (!d.ospf!.stubAreas.includes(a)) d.ospf!.stubAreas.push(a); });
add(['ospf'], 'no area <n> stub', (d, t) => { d.ospf!.stubAreas = d.ospf!.stubAreas.filter((a) => a !== num(t[2]!)); });
add(['ospf'], 'default-information originate', (d) => { d.ospf!.defaultOriginate = true; });
add(['ospf'], 'no default-information originate', (d) => { d.ospf!.defaultOriginate = false; });
add(['ospf'], 'no router-id', (d) => { delete d.ospf!.routerId; });

add(['eigrp'], 'eigrp router-id <ip>', (d, t) => { d.eigrp!.routerId = t[2]!; });
add(['eigrp'], 'network <ip>', (d, t) => { const e = d.eigrp!; e.nets = e.nets.filter((n) => !(n.net === t[1] && !n.wild)); e.nets.push({ net: t[1]! }); });
add(['eigrp'], 'network <ip> <wild>', (d, t) => { const e = d.eigrp!; e.nets = e.nets.filter((n) => !(n.net === t[1] && n.wild === t[2])); e.nets.push({ net: t[1]!, wild: t[2]! }); });
add(['eigrp'], 'no network <ip>', (d, t) => { d.eigrp!.nets = d.eigrp!.nets.filter((n) => !(n.net === t[2] && !n.wild)); });
add(['eigrp'], 'no network <ip> <wild>', (d, t) => { d.eigrp!.nets = d.eigrp!.nets.filter((n) => !(n.net === t[2] && n.wild === t[3])); });
add(['eigrp'], 'auto-summary', (d) => { d.eigrp!.autoSummary = true; });
add(['eigrp'], 'no auto-summary', (d) => { d.eigrp!.autoSummary = false; });
add(['eigrp'], 'passive-interface <rest>', (d, t) => {
  const nm = parseIfName(t.slice(1));
  if (!nm || !findIface(d, nm)) return ERR;
  if (!d.eigrp!.passive.includes(nm)) d.eigrp!.passive.push(nm);
});
add(['eigrp'], 'no passive-interface <rest>', (d, t) => { const nm = parseIfName(t.slice(2)); d.eigrp!.passive = d.eigrp!.passive.filter((p) => p !== nm); });
add(['eigrp'], 'variance <n>', (d, t) => { const v = num(t[1]!); if (v < 1 || v > 128) return ERR; d.eigrp!.variance = v; });
add(['eigrp'], 'no variance', (d) => { d.eigrp!.variance = 1; });
add(['eigrp'], 'maximum-paths <n>', (d, t) => { const v = num(t[1]!); if (v < 1 || v > 32) return ERR; d.eigrp!.maxPaths = v; });

add(['vlan'], 'name <word>', (d, t) => { const v = d.vlans.find((x) => x.id === num(d.ctx[0]!)); if (v) v.name = t[1]!; });

const aclOf = (d: Device) => d.acls.find((a) => a.name === d.ctx[0])!;
function aclRule(d: Device, t: string[]): string | void {
  const a = aclOf(d);
  const rule = t.join(' ');
  const first = t[1]!.toLowerCase();
  if (a.kind === 'extended' && !['ip', 'tcp', 'udp', 'icmp'].includes(first)) return ERR;
  if (a.kind === 'standard' && !(first === 'any' || first === 'host' || isIp(t[1]!))) return ERR;
  a.rules.push(rule);
}
add(['acl'], 'permit <rest>', aclRule);
add(['acl'], 'deny <rest>', aclRule);
add(['acl'], 'remark <rest>', (d, t) => { aclOf(d).rules.push(t.join(' ')); });


/* ---------- HSRP, STP, NAT, DHCP, BGP ---------- */

const l3Only = (d: Device) => curIfaces(d).every((i) => d.kind === 'router' || i.name.startsWith('Vlan'));
const hsrpOf = (i: Iface, g: number) => {
  i.hsrp ??= [];
  let x = i.hsrp.find((h) => h.group === g);
  if (!x) { x = { group: g, priority: 100, preempt: false }; i.hsrp.push(x); }
  return x;
};
add(['if'], 'standby <n> ip <ip>', (d, t) => { if (!l3Only(d)) return ERR; const g = num(t[1]!); if (g > 4095) return ERR; for (const i of curIfaces(d)) hsrpOf(i, g).ip = t[3]!; });
add(['if'], 'standby <n> priority <n>', (d, t) => { if (!l3Only(d)) return ERR; const v = num(t[3]!); if (v > 255) return ERR; for (const i of curIfaces(d)) hsrpOf(i, num(t[1]!)).priority = v; });
add(['if'], 'standby <n> preempt', (d, t) => { if (!l3Only(d)) return ERR; for (const i of curIfaces(d)) hsrpOf(i, num(t[1]!)).preempt = true; });
add(['if'], 'no standby <n> preempt', (d, t) => { for (const i of curIfaces(d)) { const g = i.hsrp?.find((h) => h.group === num(t[2]!)); if (g) g.preempt = false; } });
add(['if'], 'no standby <n> ip', (d, t) => { for (const i of curIfaces(d)) { const g = i.hsrp?.find((h) => h.group === num(t[2]!)); if (g) delete g.ip; } });
add(['if'], 'no standby <n>', (d, t) => { for (const i of curIfaces(d)) i.hsrp = (i.hsrp ?? []).filter((h) => h.group !== num(t[2]!)); });
add(['if'], 'standby version <n>', (d, t) => { const v = num(t[2]!); if ((v !== 1 && v !== 2) || !l3Only(d)) return ERR; for (const i of curIfaces(d)) i.hsrpVersion = v; });
add(['if'], 'standby <n> timers <n> <n>', (d) => { if (!l3Only(d)) return ERR; });
add(EXEC, 'show standby brief', (d) => { ev(d, 'standbybrief'); return showStandbyBrief(d); });
add(EXEC, 'show standby', (d) => { ev(d, 'standby'); return showStandby(d); });

const swGlobal = (d: Device) => d.kind === 'switch';
add(CFG, 'spanning-tree mode <word>', (d, t) => { if (!swGlobal(d)) return ERR; const m = t[2]!.toLowerCase(); if (m !== 'pvst' && m !== 'rapid-pvst') return ERR; d.stp.mode = m; });
add(CFG, 'spanning-tree vlan <n> priority <n>', (d, t) => {
  if (!swGlobal(d)) return ERR;
  const p = num(t[4]!);
  if (p > 61440 || p % 4096 !== 0) return '% Bridge Priority must be in increments of 4096.\n% Allowed values are:\n  0     4096  8192  12288 16384 20480 24576 28672\n  32768 36864 40960 45056 49152 53248 57344 61440';
  d.stp.prio[num(t[2]!)] = p;
});
add(CFG, 'spanning-tree vlan <n> root primary', (d, t) => {
  if (!swGlobal(d)) return ERR;
  const v = num(t[2]!);
  const others = d.world.stpPeers.filter((p) => !p.vlans || p.vlans.includes(v)).map((p) => p.priority);
  const lowest = others.length ? Math.min(...others) : 32768;
  d.stp.prio[v] = lowest <= 24576 ? Math.max(0, lowest - 4096) : 24576;
});
add(CFG, 'spanning-tree vlan <n> root secondary', (d, t) => { if (!swGlobal(d)) return ERR; d.stp.prio[num(t[2]!)] = 28672; });
add(CFG, 'no spanning-tree vlan <n> priority', (d, t) => { delete d.stp.prio[num(t[3]!)]; });
add(CFG, 'spanning-tree portfast default', (d) => { if (!swGlobal(d)) return ERR; d.stp.pfDefault = true; });
add(CFG, 'no spanning-tree portfast default', (d) => { d.stp.pfDefault = false; });
add(CFG, 'spanning-tree portfast bpduguard default', (d) => { if (!swGlobal(d)) return ERR; d.stp.bgDefault = true; });
add(CFG, 'no spanning-tree portfast bpduguard default', (d) => { d.stp.bgDefault = false; });
add(['if'], 'spanning-tree portfast', (d) => { if (!swOnly(d)) return ERR; for (const i of curIfaces(d)) i.portfast = true; });
add(['if'], 'no spanning-tree portfast', (d) => { for (const i of curIfaces(d)) i.portfast = false; });
add(['if'], 'spanning-tree bpduguard enable', (d) => { if (!swOnly(d)) return ERR; for (const i of curIfaces(d)) i.bpduguard = true; });
add(['if'], 'spanning-tree bpduguard disable', (d) => { if (!swOnly(d)) return ERR; for (const i of curIfaces(d)) i.bpduguard = false; });
add(['if'], 'no spanning-tree bpduguard', (d) => { for (const i of curIfaces(d)) delete i.bpduguard; });
add(EXEC, 'show spanning-tree', (d) => { if (!swGlobal(d)) return ERR; ev(d, 'stp'); return showSpanningTree(d); });
add(EXEC, 'show spanning-tree vlan <n>', (d, t) => { if (!swGlobal(d)) return ERR; ev(d, 'stp'); return showSpanningTree(d, num(t[3]!)); });
add(EXEC, 'show spanning-tree summary', (d) => { if (!swGlobal(d)) return ERR; ev(d, 'stpsum'); return showSpanningTreeSummary(d); });
add(EXEC, 'show interfaces status', (d) => { if (!swGlobal(d)) return ERR; ev(d, 'ifstatus'); return showInterfacesStatus(d); });
add(['priv'], 'clear errdisable interface <rest>', () => '% Cổng hết err-disabled chỉ khi nguyên nhân (BPDU) biến mất; trong phòng lab hãy sửa cấu hình thay vì xóa cờ.');

const natSides: Record<string, 'inside' | 'outside'> = { inside: 'inside', outside: 'outside' };
add(['if'], 'ip nat <word>', (d, t) => { const s = natSides[t[2]!.toLowerCase()]; if (!s || d.kind !== 'router') return ERR; for (const i of curIfaces(d)) i.nat = s; });
add(['if'], 'no ip nat <word>', (d) => { for (const i of curIfaces(d)) delete i.nat; });
add(CFG, 'ip nat pool <name> <ip> <ip> netmask <mask>', (d, t) => {
  if (d.kind !== 'router') return ERR;
  if (ipToInt(t[5]!)! < ipToInt(t[4]!)!) return '% Start address must be lower than end address.';
  d.nat.pools = d.nat.pools.filter((p) => p.name !== t[3]);
  d.nat.pools.push({ name: t[3]!, start: t[4]!, end: t[5]!, mask: t[7]! });
});
add(CFG, 'no ip nat pool <name>', (d, t) => { d.nat.pools = d.nat.pools.filter((p) => p.name !== t[4]); });
add(CFG, 'ip nat inside source static <ip> <ip>', (d, t) => {
  if (d.kind !== 'router') return ERR;
  d.nat.statics = d.nat.statics.filter((s) => s.local !== t[5]);
  d.nat.statics.push({ local: t[5]!, global: t[6]! });
});
add(CFG, 'no ip nat inside source static <ip> <ip>', (d, t) => { d.nat.statics = d.nat.statics.filter((s) => !(s.local === t[6] && s.global === t[7])); });
add(CFG, 'ip nat inside source list <word> interface <rest>', (d, t) => {
  if (d.kind !== 'router') return ERR;
  const over = t[t.length - 1]!.toLowerCase() === 'overload';
  const nm = parseIfName(over ? t.slice(7, -1) : t.slice(7));
  if (!nm || !findIface(d, nm)) return ERR;
  d.nat.rules = d.nat.rules.filter((r) => r.acl !== t[5]);
  d.nat.rules.push({ acl: t[5]!, iface: nm, overload: over });
});
add(CFG, 'ip nat inside source list <word> pool <name>', (d, t) => {
  if (d.kind !== 'router') return ERR;
  d.nat.rules = d.nat.rules.filter((r) => r.acl !== t[5]);
  d.nat.rules.push({ acl: t[5]!, pool: t[7]!, overload: false });
});
add(CFG, 'ip nat inside source list <word> pool <name> overload', (d, t) => {
  if (d.kind !== 'router') return ERR;
  d.nat.rules = d.nat.rules.filter((r) => r.acl !== t[5]);
  d.nat.rules.push({ acl: t[5]!, pool: t[7]!, overload: true });
});
add(CFG, 'no ip nat inside source list <word> <rest>', (d, t) => { d.nat.rules = d.nat.rules.filter((r) => r.acl !== t[6]); });
add(EXEC, 'show ip nat translations', (d) => { ev(d, 'nat'); return showNatTranslations(d); });
add(EXEC, 'show ip nat statistics', (d) => { ev(d, 'natstat'); return showNatStatistics(d); });
add(['priv'], 'clear ip nat translation *', () => {});

add(CFG, 'ip dhcp pool <name>', (d, t) => {
  if (d.kind !== 'router') return ERR;
  if (!d.dhcp.pools.some((p) => p.name === t[3])) d.dhcp.pools.push({ name: t[3]! });
  d.mode = 'dhcp'; d.ctx = [t[3]!];
});
add(CFG, 'no ip dhcp pool <name>', (d, t) => { d.dhcp.pools = d.dhcp.pools.filter((p) => p.name !== t[4]); });
add(CFG, 'ip dhcp excluded-address <ip>', (d, t) => { if (d.kind !== 'router') return ERR; d.dhcp.excluded.push({ from: t[3]!, to: t[3]! }); });
add(CFG, 'ip dhcp excluded-address <ip> <ip>', (d, t) => { if (d.kind !== 'router') return ERR; if (ipToInt(t[4]!)! < ipToInt(t[3]!)!) return ERR; d.dhcp.excluded.push({ from: t[3]!, to: t[4]! }); });
add(CFG, 'no ip dhcp excluded-address <ip> <ip>', (d, t) => { d.dhcp.excluded = d.dhcp.excluded.filter((e) => !(e.from === t[4] && e.to === t[5])); });
add(CFG, 'no ip dhcp excluded-address <ip>', (d, t) => { d.dhcp.excluded = d.dhcp.excluded.filter((e) => !(e.from === t[4] && e.to === t[4])); });
const poolOf = (d: Device) => d.dhcp.pools.find((p) => p.name === d.ctx[0])!;
add(['dhcp'], 'network <ip> <mask>', (d, t) => { const p = poolOf(d); p.net = networkOf(t[1]!, t[2]!); p.mask = t[2]!; });
add(['dhcp'], 'default-router <ip>', (d, t) => { poolOf(d).router = t[1]!; });
add(['dhcp'], 'dns-server <ip>', (d, t) => { poolOf(d).dns = t[1]!; });
add(['dhcp'], 'domain-name <name>', (d, t) => { poolOf(d).domain = t[1]!; });
add(['dhcp'], 'lease <n>', (d, t) => { poolOf(d).lease = num(t[1]!); });
add(['if'], 'ip helper-address <ip>', (d, t) => { if (d.kind === 'switch' && !l3Only(d)) return ERR; for (const i of curIfaces(d)) { i.helpers ??= []; if (!i.helpers.includes(t[2]!)) i.helpers.push(t[2]!); } });
add(['if'], 'no ip helper-address <ip>', (d, t) => { for (const i of curIfaces(d)) i.helpers = (i.helpers ?? []).filter((h) => h !== t[3]); });
add(EXEC, 'show ip dhcp binding', (d) => { ev(d, 'dhcpbind'); return showDhcpBinding(d); });
add(EXEC, 'show ip dhcp pool', (d) => { ev(d, 'dhcppool'); return showDhcpPool(d); });

add(CFG, 'router bgp <n>', (d, t) => {
  if (d.kind !== 'router') return ERR;
  const a = num(t[2]!);
  if (a < 1 || a > 4294967295) return ERR;
  if (!d.bgp) d.bgp = { asn: a, neighbors: [], nets: [] };
  else if (d.bgp.asn !== a) return `BGP is already running; AS is ${d.bgp.asn}`;
  d.mode = 'bgp'; d.ctx = [t[2]!];
});
add(CFG, 'no router bgp <n>', (d) => { delete d.bgp; });
const nbr = (d: Device, ip: string) => { const b = d.bgp!; let n = b.neighbors.find((x) => x.ip === ip); if (!n) { n = { ip, shutdown: false }; b.neighbors.push(n); } return n; };
add(['bgp'], 'bgp router-id <ip>', (d, t) => { d.bgp!.routerId = t[2]!; });
add(['bgp'], 'neighbor <ip> remote-as <n>', (d, t) => {
  const n = nbr(d, t[1]!);
  const a = num(t[3]!);
  if (n.remoteAs !== undefined && n.remoteAs !== a) return '% Cannot change the remote-as of an existing neighbor; "no neighbor <ip>" first.';
  n.remoteAs = a;
});
add(['bgp'], 'neighbor <ip> shutdown', (d, t) => { nbr(d, t[1]!).shutdown = true; });
add(['bgp'], 'no neighbor <ip> shutdown', (d, t) => { const n = d.bgp!.neighbors.find((x) => x.ip === t[2]); if (n) n.shutdown = false; });
add(['bgp'], 'neighbor <ip> description <rest>', (d, t) => { nbr(d, t[1]!).desc = t.slice(3).join(' '); });
add(['bgp'], 'no neighbor <ip>', (d, t) => { d.bgp!.neighbors = d.bgp!.neighbors.filter((x) => x.ip !== t[2]); });
add(['bgp'], 'network <ip> mask <mask>', (d, t) => { const b = d.bgp!; b.nets = b.nets.filter((n) => !(n.net === t[1] && n.mask === t[3])); b.nets.push({ net: t[1]!, mask: t[3]! }); });
add(['bgp'], 'network <ip>', (d, t) => {
  const first = num(t[1]!.split('.')[0]!);
  const mask = first < 128 ? '255.0.0.0' : first < 192 ? '255.255.0.0' : '255.255.255.0';
  const b = d.bgp!; b.nets = b.nets.filter((n) => !(n.net === t[1] && n.mask === mask)); b.nets.push({ net: t[1]!, mask });
});
add(['bgp'], 'no network <ip> mask <mask>', (d, t) => { d.bgp!.nets = d.bgp!.nets.filter((n) => !(n.net === t[2] && n.mask === t[4])); });
add(EXEC, 'show ip bgp summary', (d) => { ev(d, 'bgpsum'); return showBgpSummary(d); });
add(EXEC, 'show ip bgp neighbors', (d) => { ev(d, 'bgpnbr'); return showBgpNeighbor(d); });
add(EXEC, 'show ip bgp neighbors <ip>', (d, t) => { ev(d, 'bgpnbr'); return showBgpNeighbor(d, t[4]); });
add(EXEC, 'show ip bgp neighbors <ip> advertised-routes', (d, t) => { ev(d, 'bgpadv'); return showBgpAdvertised(d, t[4]!); });
add(EXEC, 'show ip bgp', (d) => { ev(d, 'bgp'); return showIpBgp(d); });
add(['priv'], 'clear ip bgp *', () => 'Đã đặt lại các phiên BGP.');

registerIpv6(add, ERR);

/* ---------- Thoát ---------- */

const back: Partial<Record<Mode, Mode>> = { if: 'config', line: 'config', ospf: 'config', eigrp: 'config', vlan: 'config', acl: 'config', vrf: 'config', vrfaf: 'vrf', dhcp: 'config', bgp: 'config', ospf6: 'config', ospf6af: 'ospf6', config: 'priv', priv: 'user' };
add(['user', 'priv', 'config', ...SUB_MODES], 'exit', (d) => {
  const to = back[d.mode];
  if (to) { if (d.mode !== 'vrfaf' && d.mode !== 'ospf6af') d.ctx = []; d.mode = to; }
  else return 'Trong phòng lab bạn không cần đăng xuất. Gõ "enable" để vào chế độ đặc quyền.';
});
add(['config', ...SUB_MODES], 'end', (d) => { d.mode = 'priv'; d.ctx = []; });

export { SPECS, ERR };
