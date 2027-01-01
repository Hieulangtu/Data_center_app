import { maskToPrefix } from './net.ts';
import type { NetView } from './netview.ts';

export type Mode = 'user' | 'priv' | 'config' | 'if' | 'line' | 'ospf' | 'eigrp' | 'vlan' | 'acl' | 'vrf' | 'vrfaf' | 'dhcp' | 'bgp' | 'ospf6' | 'ospf6af';

/** Các chế độ con của cấu hình toàn cục (gõ lệnh toàn cục ở đây sẽ tự thoát về config). */
export const SUB_MODES: Mode[] = ['if', 'line', 'ospf', 'eigrp', 'vlan', 'acl', 'vrf', 'vrfaf', 'dhcp', 'bgp', 'ospf6', 'ospf6af'];

export interface PortSec { enabled: boolean; max: number; violation: 'shutdown' | 'restrict' | 'protect'; sticky: boolean }

export interface Iface {
  name: string;
  ip?: string;
  mask?: string;
  shutdown: boolean;
  desc?: string;
  /** Có cáp nối (do bài lab quy định) */
  link: boolean;
  swMode: 'dynamic' | 'access' | 'trunk';
  vlan: number;
  trunkVlans: string;
  nativeVlan: number;
  aclIn?: string;
  aclOut?: string;
  ps: PortSec;
  /** VRF mà giao diện thuộc về (không có = bảng định tuyến toàn cục) */
  vrf?: string;
  ospfPri?: number;
  ospfCost?: number;
  ospfHello?: number;
  ospfDead?: number;
  ospfNet?: 'point-to-point' | 'broadcast';
  /** Cấu hình đường hầm GRE (chỉ giao diện Tunnel) */
  tun?: { source?: string; dest?: string };
  ipMtu?: number;
  mss?: number;
  /** HSRP: mỗi nhóm một mục */
  hsrp?: HsrpGroup[];
  hsrpVersion?: 1 | 2;
  /** STP */
  portfast?: boolean;
  bpduguard?: boolean;
  /** NAT */
  nat?: 'inside' | 'outside';
  /** DHCP relay */
  helpers?: string[];
  v6?: IfaceV6;
  /** Giao diện con trên router: VLAN mà nó nhận (encapsulation dot1Q) */
  dot1q?: number;
  dot1qNative?: boolean;
  /** Do bàn nối mạng tính: đầu kia là trunk nên cổng dynamic auto cũng thành trunk */
  peerTrunk?: boolean;
}

/** IPv6 và OSPFv3 trên một giao diện. Một giao diện có thể mang nhiều địa chỉ global. */
export interface IfaceV6 {
  addrs: { ip: string; len: number; eui?: boolean }[];
  /** Link-local đặt tay; không có thì tự tạo theo EUI-64 */
  ll?: string;
  enabled: boolean;
  mtu?: number;
  area?: number;
  net?: 'point-to-point' | 'broadcast';
  cost?: number; pri?: number; hello?: number; dead?: number;
}
export interface Ospf6Cfg {
  pid: number;
  /** af: router ospfv3 (address family). classic: ipv6 router ospf. */
  style: 'af' | 'classic';
  rid?: string; passive: string[]; passiveDefault: boolean; nonPassive: string[]; refBw: number;
}
export interface V6Cfg { routing: boolean; routes: { net: string; len: number; next: string; ifname?: string; ad: number }[]; ospf?: Ospf6Cfg }
/** Láng giềng OSPFv3 giả lập; ll là địa chỉ link-local, cũng là next hop của các đường nó quảng bá. */
export interface OspfV6Peer {
  routerId: string; ifname: string; ll: string; area: number; advertises: string[];
  priority?: number; hello?: number; dead?: number; mtu?: number; cost?: number;
}

export interface HsrpGroup { group: number; ip?: string; priority: number; preempt: boolean }
export interface StpCfg { mode: 'pvst' | 'rapid-pvst'; prio: Record<number, number>; pfDefault: boolean; bgDefault: boolean }
export interface NatPool { name: string; start: string; end: string; mask: string }
export interface NatRule { acl: string; pool?: string; iface?: string; overload: boolean }
export interface NatCfg { pools: NatPool[]; statics: { local: string; global: string }[]; rules: NatRule[] }
export interface DhcpPool { name: string; net?: string; mask?: string; router?: string; dns?: string; lease?: number; domain?: string }
export interface DhcpCfg { excluded: { from: string; to: string }[]; pools: DhcpPool[] }
export interface BgpNeighbor { ip: string; remoteAs?: number; shutdown: boolean; desc?: string }
export interface BgpCfg { asn: number; routerId?: string; neighbors: BgpNeighbor[]; nets: { net: string; mask: string }[] }

/** Láng giềng HSRP giả lập trên một giao diện: peerIp là IP thật của router kia, vip là địa chỉ ảo nó khai báo. */
export interface HsrpPeer { ifname: string; group: number; peerIp: string; vip: string; priority: number; preempt: boolean; active: boolean; version?: 1 | 2 }
/** Switch láng giềng trong STP: cost là chi phí về root của chính switch đó (0 nếu nó là root). */
export interface StpPeer { ifname: string; mac: string; priority: number; cost: number; vlans?: number[] }
/** Luồng từ máy trong LAN ra ngoài, dùng để sinh bản dịch NAT. */
export interface NatFlow { src: string; dst: string; port?: number }
export interface DhcpClient { id: string; ifname: string }
export interface DhcpServer { ip: string; net: string; mask: string; router: string }
export interface BgpPeer { ip: string; asn: number; /** AS mà phía kia mong đợi ở ta */ expectAs: number; advertises: string[] }

export interface StaticRoute { net: string; mask: string; next: string; ad: number; vrf?: string }
export interface VrfCfg { name: string; rd?: string; style: 'ip' | 'definition' }
export interface Acl { name: string; kind: 'standard' | 'extended'; rules: string[] }
export interface LineCfg { password?: string; login?: 'plain' | 'local'; transport?: string }
export interface OspfCfg {
  pid: number; routerId?: string; nets: { net: string; wild: string; area: number }[]; passive: string[]; defaultOriginate: boolean;
  /** passive-interface default, kèm danh sách cổng được no passive-interface */
  passiveDefault: boolean; nonPassive: string[];
  refBw: number; stubAreas: number[];
}
export interface EigrpCfg {
  as: number; routerId?: string; nets: { net: string; wild?: string }[]; passive: string[];
  autoSummary: boolean; variance: number; maxPaths: number;
}

/** Láng giềng OSPF giả lập. advertises: mạng trong vùng; interArea: mạng vùng khác do ABR quảng bá (O IA). */
export interface OspfPeer {
  routerId: string; ifname: string; peerIp: string; area: number; advertises: string[];
  interArea?: string[]; priority?: number; hello?: number; dead?: number; stub?: boolean; cost?: number;
  /** Kẹt ở EXSTART do lệch MTU: thấy nhau nhưng không trao đổi được đường */
  stuck?: boolean;
}
export interface EigrpRoute { net: string; fd: number; rd: number }
/** Láng giềng EIGRP giả lập: các tuyến kèm feasible distance (FD qua láng giềng) và reported distance (RD). */
export interface EigrpPeer { as: number; routerId: string; ifname: string; peerIp: string; routes: EigrpRoute[] }
/** Đầu kia của đường hầm GRE: tunnelIp là IP đầu hầm bên kia, expectSource là địa chỉ mà bên kia khai báo làm tunnel destination. */
export interface GreRemote { addr: string; expectSource: string; tunnelIp: string }
export interface World {
  hosts: string[]; ospfPeers: OspfPeer[]; eigrpPeers: EigrpPeer[]; greRemotes: GreRemote[];
  hsrpPeers: HsrpPeer[]; stpPeers: StpPeer[]; bpduPorts: string[]; natFlows: NatFlow[]; dhcpClients: DhcpClient[]; dhcpServers: DhcpServer[]; bgpPeers: BgpPeer[];
  /** Địa chỉ IPv6 trả lời ping */
  hosts6: string[];
  /** Thiết bị ở đầu kia và link-local của nó */
  v6Links: { ifname: string; ll: string }[];
  ospf6Peers: OspfV6Peer[];
  /** DR và BDR đã bầu (router ID). Chưa có thì tính theo priority và router ID hiện tại. */
  drSnapshot?: { dr: string; bdr: string };
  /** Có khi thiết bị nằm trên bàn nối mạng nhiều thiết bị */
  net?: NetView;
}

/** Cổng đang chạy như trunk, kể cả khi DTP tự thương lượng. */
export const opTrunk = (i: Iface) => i.swMode === 'trunk' || (i.swMode === 'dynamic' && !!i.peerTrunk);
export const isSub = (i: { name: string }) => i.name.includes('.');

export interface Device {
  kind: 'router' | 'switch';
  hostname: string;
  mode: Mode;
  ctx: string[];
  enableSecret?: string;
  enablePassword?: string;
  passEnc: boolean;
  banner?: string;
  domain?: string;
  users: { name: string; secret: string }[];
  rsa: boolean;
  sshVersion?: number;
  ifaces: Iface[];
  vlans: { id: number; name: string }[];
  routes: StaticRoute[];
  defaultGateway?: string;
  ospf?: OspfCfg;
  eigrp?: EigrpCfg;
  bgp?: BgpCfg;
  stp: StpCfg;
  nat: NatCfg;
  dhcp: DhcpCfg;
  vrfs: VrfCfg[];
  v6: V6Cfg;
  acls: Acl[];
  vty: LineCfg;
  console: LineCfg;
  saved: boolean;
  startup?: string;
  events: string[];
  world: World;
}

export const IF_PREFIX: [string, string, string][] = [
  ['gigabitethernet', 'GigabitEthernet', 'Gi'],
  ['fastethernet', 'FastEthernet', 'Fa'],
  ['vlan', 'Vlan', 'Vl'],
  ['loopback', 'Loopback', 'Lo'],
  ['tunnel', 'Tunnel', 'Tu'],
];

export function shortName(full: string): string {
  for (const [, f, s] of IF_PREFIX) if (full.startsWith(f)) return s + full.slice(f.length);
  return full;
}

export function newIface(name: string, kind: 'router' | 'switch'): Iface {
  return {
    name, shutdown: kind === 'router' || name.startsWith('Vlan'), link: false, swMode: 'dynamic', vlan: 1, trunkVlans: 'all', nativeVlan: 1,
    ps: { enabled: false, max: 1, violation: 'shutdown', sticky: false },
  };
}

export interface Preset {
  kind: 'router' | 'switch';
  hostname: string;
  /** Giao diện có cáp nối (tên đầy đủ) */
  links: string[];
  hosts?: string[];
  ospfPeers?: OspfPeer[];
  eigrpPeers?: EigrpPeer[];
  greRemotes?: GreRemote[];
  hsrpPeers?: HsrpPeer[];
  stpPeers?: StpPeer[];
  /** Cổng nhận được BPDU từ một switch lạ (rogue) */
  bpduPorts?: string[];
  natFlows?: NatFlow[];
  dhcpClients?: DhcpClient[];
  dhcpServers?: DhcpServer[];
  bgpPeers?: BgpPeer[];
  hosts6?: string[];
  v6Links?: { ifname: string; ll: string }[];
  ospf6Peers?: OspfV6Peer[];
  /** DR và BDR đã bầu từ trước (router ID) */
  drSnapshot?: { dr: string; bdr: string };
  setup?: (d: Device) => void;
}

export function makeDevice(p: Preset): Device {
  const ifaces: Iface[] = [];
  if (p.kind === 'router') {
    for (const n of ['GigabitEthernet0/0', 'GigabitEthernet0/1', 'GigabitEthernet0/2']) ifaces.push(newIface(n, 'router'));
  } else {
    for (let i = 1; i <= 24; i++) ifaces.push(newIface(`FastEthernet0/${i}`, 'switch'));
    for (let i = 1; i <= 2; i++) ifaces.push(newIface(`GigabitEthernet0/${i}`, 'switch'));
    ifaces.push(newIface('Vlan1', 'switch'));
  }
  for (const i of ifaces) i.link = p.links.includes(i.name);
  const d: Device = {
    kind: p.kind, hostname: p.hostname, mode: 'user', ctx: [], passEnc: false, users: [], rsa: false, ifaces,
    vlans: [{ id: 1, name: 'default' }], routes: [], acls: [], vty: {}, console: {}, saved: true, events: [],
    vrfs: [], v6: { routing: false, routes: [] }, stp: { mode: 'pvst', prio: {}, pfDefault: false, bgDefault: false }, nat: { pools: [], statics: [], rules: [] }, dhcp: { excluded: [], pools: [] },
    world: { hosts: p.hosts ?? [], ospfPeers: p.ospfPeers ?? [], eigrpPeers: p.eigrpPeers ?? [], greRemotes: p.greRemotes ?? [], drSnapshot: p.drSnapshot,
      hsrpPeers: p.hsrpPeers ?? [], stpPeers: p.stpPeers ?? [], bpduPorts: p.bpduPorts ?? [], natFlows: p.natFlows ?? [], dhcpClients: p.dhcpClients ?? [], dhcpServers: p.dhcpServers ?? [], bgpPeers: p.bgpPeers ?? [],
      hosts6: p.hosts6 ?? [], v6Links: [...(p.v6Links ?? []), ...(p.ospf6Peers ?? []).map((x) => ({ ifname: x.ifname, ll: x.ll }))], ospf6Peers: p.ospf6Peers ?? [] },
  };
  p.setup?.(d);
  return d;
}

export function findIface(d: Device, name: string): Iface | undefined {
  return d.ifaces.find((i) => i.name === name);
}

/** Phân tích tên giao diện người dùng gõ (g0/0, gi0/0, fa0/1, vlan 10). */
export function parseIfName(tokens: string[]): string | null {
  const raw = tokens.join('').toLowerCase();
  const m = /^([a-z]+)(\d[\d/.]*)$/.exec(raw);
  if (!m) return null;
  const word = m[1]!;
  const num = m[2]!;
  for (const [long, full] of IF_PREFIX) {
    if (long.startsWith(word)) return full + num;
  }
  return null;
}

export function prompt(d: Device): string {
  const h = d.hostname;
  switch (d.mode) {
    case 'user': return `${h}>`;
    case 'priv': return `${h}#`;
    case 'config': return `${h}(config)#`;
    case 'if': return `${h}(config-${d.ctx.length > 1 ? 'if-range' : d.ctx[0]?.includes('.') ? 'subif' : 'if'})#`;
    case 'line': return `${h}(config-line)#`;
    case 'ospf': case 'eigrp': return `${h}(config-router)#`;
    case 'dhcp': return `${h}(dhcp-config)#`;
    case 'bgp': return `${h}(config-router)#`;
    case 'ospf6': return `${h}(config-${d.ctx[0] === 'classic' ? 'rtr' : 'router'})#`;
    case 'ospf6af': return `${h}(config-router-af)#`;
    case 'vrf': return `${h}(config-vrf)#`;
    case 'vrfaf': return `${h}(config-vrf-af)#`;
    case 'vlan': return `${h}(config-vlan)#`;
    case 'acl': {
      const a = d.acls.find((x) => x.name === d.ctx[0]);
      return `${h}(config-${a?.kind === 'standard' ? 'std' : 'ext'}-nacl)#`;
    }
  }
}

export function prefixLen(mask: string): number { return maskToPrefix(mask); }
