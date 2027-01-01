import type { Lab } from './labs.ts';
import type { Device } from '../lib/cli/device.ts';
import { findIface } from '../lib/cli/device.ts';
import { linkLocalOf, mtu6, ospf6Dr, ospf6Neighbors, ospf6Passive, routes6 } from '../lib/cli/ipv6.ts';

/* Lab IPv6 và OSPFv3. Địa chỉ dùng dải tài liệu 2001:db8::/32. */

const G0 = 'GigabitEthernet0/0';
const G1 = 'GigabitEthernet0/1';
const G2 = 'GigabitEthernet0/2';
const I = (d: Device, n: string) => findIface(d, n)!;
const has = (d: Device, n: string, ip: string, len = 64) => !I(d, n).shutdown && !!I(d, n).v6?.addrs.some((a) => a.ip === ip && a.len === len);
const ll = (d: Device, n: string) => linkLocalOf(d, I(d, n));
const shown = (d: Device, e: string) => d.events.includes(`show:${e}`);
const pinged = (d: Device, ip: string) => d.events.includes(`ping6:${ip}:ok`);
const via = (d: Device, ip: string, n: string) => d.events.includes(`ping6via:${ip}:${n}`);
const saved = (d: Device) => d.saved && d.startup !== undefined;
const route = (d: Device, net: string, len: number, next: string, ad: number, ifname?: string) => d.v6.routes.some((r) => r.net === net && r.len === len && r.next === next && r.ad === ad && (ifname === undefined || r.ifname === ifname));
const full = (d: Device, rid: string) => ospf6Neighbors(d).some((n) => n.peer.routerId === rid && n.state === 'FULL');
const set = (d: Device, n: string, ip: string, linkLocal?: string, len = 64) => {
  const i = I(d, n);
  i.shutdown = false;
  i.v6 = { addrs: [{ ip, len }], enabled: false, ...(linkLocal ? { ll: linkLocal } : {}) };
};

export const LABS_IPV6: Lab[] = [
  {
    id: 'ipv6-co-ban',
    title: 'Địa chỉ IPv6 trên router: global, link-local và EUI-64',
    level: 'CCNA',
    summary: 'Bật định tuyến IPv6, đặt địa chỉ global và link-local dễ nhớ, để router tự tạo phần máy bằng EUI-64, rồi kiểm tra.',
    scenario: 'Văn phòng bắt đầu dùng IPv6. R1 cần làm cổng mặc định cho LAN (Gi0/0), nối lên router lõi (Gi0/1) và có thêm một mạng thử nghiệm (Gi0/2).',
    topology: 'PC (2001:db8:10::100) --- Gi0/0 [R1] Gi0/1 --- (2001:db8:12::2, fe80::2) Router lõi\n                                  |\n                                Gi0/2: 2001:db8:30::/64 (EUI-64)\nGi0/0: 2001:db8:10::1/64, fe80::1     Gi0/1: 2001:db8:12::1/64',
    preset: { kind: 'router', hostname: 'R1', links: [G0, G1, G2], hosts6: ['2001:db8:10::100', '2001:db8:12::2'], v6Links: [{ ifname: G1, ll: 'fe80::2' }] },
    tasks: [
      { text: 'Bật định tuyến IPv6', hint: '"ipv6 unicast-routing" ở config. Thiếu lệnh này, router có địa chỉ IPv6 nhưng không chuyển tiếp gói và không phát RA cho máy trạm.', check: (d) => d.v6.routing },
      { text: 'Gi0/0: 2001:db8:10::1/64, link-local fe80::1, bật cổng', hint: 'Hai lệnh riêng: "ipv6 address 2001:db8:10::1/64" và "ipv6 address fe80::1 link-local" (không ghi /64).', check: (d) => has(d, G0, '2001:DB8:10::1') && ll(d, G0) === 'FE80::1' },
      { text: 'Gi0/1: 2001:db8:12::1/64, bật cổng', hint: 'Không đặt link-local thì router tự tạo một địa chỉ từ MAC.', check: (d) => has(d, G1, '2001:DB8:12::1') },
      { text: 'Gi0/2: tiền tố 2001:db8:30::/64, phần máy tạo bằng EUI-64, bật cổng', hint: '"ipv6 address 2001:db8:30::/64 eui-64". Tìm FFFE ở giữa phần máy của địa chỉ.', check: (d) => !I(d, G2).shutdown && !!I(d, G2).v6?.addrs.some((a) => a.eui && a.ip.startsWith('2001:DB8:30:')) },
      { text: 'Chạy "show ipv6 interface brief": mỗi cổng có một link-local và một global', hint: 'Dòng đầu dưới tên cổng là link-local (FE80).', check: (d) => shown(d, 'v6brief') },
      { text: 'Chạy "show ipv6 interface g0/0", tìm nhóm FF02::2', hint: 'FF02::2 là nhóm "mọi router". Nó chỉ xuất hiện khi đã bật ipv6 unicast-routing.', check: (d) => shown(d, 'v6int') && d.v6.routing },
      { text: 'Ping PC và ping link-local fe80::2 của router lõi', hint: '"ping 2001:db8:10::100" và "ping fe80::2". Với link-local, thiết bị thật sẽ hỏi cổng ra; phòng lab tự điền.', check: (d) => pinged(d, '2001:DB8:10::100') && pinged(d, 'FE80::2') },
      { text: 'Lưu cấu hình', hint: 'write memory', check: saved },
    ],
    solution: ['enable', 'configure terminal', 'ipv6 unicast-routing', 'interface g0/0', 'ipv6 address 2001:db8:10::1/64', 'ipv6 address fe80::1 link-local', 'no shutdown', 'interface g0/1', 'ipv6 address 2001:db8:12::1/64', 'no shutdown', 'interface g0/2', 'ipv6 address 2001:db8:30::/64 eui-64', 'no shutdown', 'end', 'show ipv6 interface brief', 'show ipv6 interface g0/0', 'ping 2001:db8:10::100', 'ping fe80::2', 'write memory'],
    lessonId: 'm3-ipv6',
  },
  {
    id: 'ipv6-duong-tinh',
    title: 'Bốn loại đường tĩnh IPv6, có thử đường dự phòng',
    level: 'CCNA',
    summary: 'Đường tới một mạng, đường dự phòng (floating), đường tới một máy, đường mặc định qua link-local. Tắt đường chính để chứng minh dự phòng chạy.',
    scenario: 'R1 có hai đường tới mạng máy chủ 2001:db8:20::/64: đường chính qua R2, đường dự phòng qua R3. Riêng máy chủ DNS phải luôn đi qua R3. Mọi thứ khác ra Internet qua R2.',
    topology: '                 Gi0/1 --- 2001:db8:12::/64 --- (::2, fe80::2) [R2] ---+\nLAN --- Gi0/0 [R1]                                                     +--- 2001:db8:20::/64\n                 Gi0/2 --- 2001:db8:13::/64 --- (::3, fe80::3) [R3] ---+\nMáy chủ web: 2001:db8:20::10    DNS: 2001:db8:20::53    Internet: 2001:db8:ffff::8',
    preset: {
      kind: 'router', hostname: 'R1', links: [G0, G1, G2],
      hosts6: ['2001:db8:12::2', '2001:db8:13::3', '2001:db8:20::10', '2001:db8:20::53', '2001:db8:ffff::8'],
      v6Links: [{ ifname: G1, ll: 'fe80::2' }, { ifname: G2, ll: 'fe80::3' }],
      setup: (d) => { d.v6.routing = true; set(d, G0, '2001:DB8:10::1'); set(d, G1, '2001:DB8:12::1'); set(d, G2, '2001:DB8:13::1'); },
    },
    tasks: [
      { text: 'Đường chính tới 2001:db8:20::/64 qua 2001:db8:12::2', hint: 'ipv6 route 2001:db8:20::/64 2001:db8:12::2. AD mặc định là 1.', check: (d) => route(d, '2001:DB8:20::', 64, '2001:DB8:12::2', 1) },
      { text: 'Đường dự phòng tới cùng mạng qua 2001:db8:13::3, AD 200', hint: 'Thêm số AD ở cuối lệnh. AD cao hơn thì chỉ được dùng khi đường chính mất.', check: (d) => route(d, '2001:DB8:20::', 64, '2001:DB8:13::3', 200) },
      { text: 'Đường riêng tới máy chủ DNS 2001:db8:20::53 qua 2001:db8:13::3', hint: 'Đường tới một máy dùng tiền tố /128.', check: (d) => route(d, '2001:DB8:20::53', 128, '2001:DB8:13::3', 1) },
      { text: 'Đường mặc định qua link-local fe80::2, cổng Gi0/1', hint: 'ipv6 route ::/0 g0/1 fe80::2. Next hop link-local bắt buộc kèm cổng ra.', check: (d) => route(d, '::', 0, 'FE80::2', 1, G1) },
      { text: 'Chạy "show ipv6 route" khi mọi cổng đang lên: không thấy đường dự phòng', hint: 'Bảng chỉ hiện đường đang dùng. Đường dự phòng nằm trong running-config.', check: (d) => shown(d, 'v6route') },
      { text: 'Ping DNS: gói đi qua Gi0/2 dù đường chính đang sống', hint: 'ping 2001:db8:20::53. Tiền tố dài nhất (/128) thắng, không cần xét AD.', check: (d) => via(d, '2001:DB8:20::53', G2) },
      { text: 'Tắt Gi0/1 rồi ping 2001:db8:20::10: gói phải đi qua Gi0/2', hint: 'interface g0/1, shutdown, rồi "do ping 2001:db8:20::10". Xem lại show ipv6 route lúc này.', check: (d) => via(d, '2001:DB8:20::10', G2) },
      { text: 'Bật lại Gi0/1, ping 2001:db8:ffff::8 và lưu cấu hình', hint: 'no shutdown, ping, write memory.', check: (d) => !I(d, G1).shutdown && pinged(d, '2001:DB8:FFFF::8') && saved(d) },
    ],
    solution: ['enable', 'configure terminal', 'ipv6 route 2001:db8:20::/64 2001:db8:12::2', 'ipv6 route 2001:db8:20::/64 2001:db8:13::3 200', 'ipv6 route 2001:db8:20::53/128 2001:db8:13::3', 'ipv6 route ::/0 g0/1 fe80::2', 'do show ipv6 route', 'do ping 2001:db8:20::53', 'interface g0/1', 'shutdown', 'do show ipv6 route', 'do ping 2001:db8:20::10', 'no shutdown', 'end', 'ping 2001:db8:ffff::8', 'write memory'],
    lessonId: 'm3-ospfv3',
  },
  {
    id: 'ospfv3-don-vung',
    title: 'OSPFv3 một vùng bằng cú pháp address family',
    level: 'CCNA',
    summary: 'router ospfv3, router-id, passive-interface, bật trên từng cổng, liên kết point-to-point, đọc láng giềng và bảng định tuyến.',
    scenario: 'R1 chỉ có địa chỉ IPv6, không có IPv4 nào. R2 (router-id 2.2.2.2) đã chạy OSPFv3 vùng 0 và quảng bá mạng 2001:db8:20::/64. Cổng LAN không được gửi Hello.',
    topology: '2001:db8:10::/64 --- Gi0/0 [R1] Gi0/1 --- 2001:db8:12::/64 --- (fe80::2) [R2 2.2.2.2] --- 2001:db8:20::/64',
    preset: {
      kind: 'router', hostname: 'R1', links: [G0, G1], hosts6: ['2001:db8:10::100', '2001:db8:12::2', '2001:db8:20::10'],
      ospf6Peers: [{ routerId: '2.2.2.2', ifname: G1, ll: 'fe80::2', area: 0, advertises: ['2001:db8:20::/64'] }],
      setup: (d) => { set(d, G0, '2001:DB8:10::1', 'FE80::1'); set(d, G1, '2001:DB8:12::1', 'FE80::1'); },
    },
    tasks: [
      { text: 'Bật định tuyến IPv6', hint: 'ipv6 unicast-routing. Thiếu lệnh này thì router ospfv3 bị từ chối.', check: (d) => d.v6.routing },
      { text: 'Tạo tiến trình "router ospfv3 1" với router-id 1.1.1.1', hint: 'Router ID vẫn có dạng IPv4. Router này không có IPv4 nào nên phải đặt tay.', check: (d) => d.v6.ospf?.pid === 1 && d.v6.ospf.style === 'af' && d.v6.ospf.rid === '1.1.1.1' },
      { text: 'Trong address-family ipv6 unicast: đặt Gi0/0 là passive', hint: 'address-family ipv6 unicast, rồi passive-interface g0/0.', check: (d) => ospf6Passive(d, G0) && !ospf6Passive(d, G1) },
      { text: 'Bật OSPFv3 vùng 0 trên cả Gi0/0 và Gi0/1', hint: 'Trên từng cổng: ospfv3 1 ipv6 area 0. Không có lệnh network như OSPFv2.', check: (d) => I(d, G0).v6?.area === 0 && I(d, G1).v6?.area === 0 },
      { text: 'Đặt Gi0/1 là liên kết point-to-point', hint: 'ospfv3 network point-to-point. Liên kết chỉ có hai router thì không cần bầu DR.', check: (d) => I(d, G1).v6?.net === 'point-to-point' },
      { text: 'Chạy "show ospfv3 neighbor": 2.2.2.2 ở trạng thái FULL/  -', hint: 'Dấu gạch nghĩa là không có DR, đúng với point-to-point.', check: (d) => shown(d, 'ospf6nbr') && full(d, '2.2.2.2') },
      { text: 'Chạy "show ipv6 route ospf": next hop là FE80::2', hint: 'Láng giềng OSPFv3 dùng link-local, nên phải đọc kèm cổng ra.', check: (d) => shown(d, 'v6route') && routes6(d).some((r) => r.code === 'O') },
      { text: 'Ping 2001:db8:20::10 và lưu cấu hình', hint: 'ping rồi write memory.', check: (d) => pinged(d, '2001:DB8:20::10') && saved(d) },
    ],
    solution: ['enable', 'configure terminal', 'ipv6 unicast-routing', 'router ospfv3 1', 'router-id 1.1.1.1', 'address-family ipv6 unicast', 'passive-interface g0/0', 'exit-address-family', 'interface g0/0', 'ospfv3 1 ipv6 area 0', 'interface g0/1', 'ospfv3 1 ipv6 area 0', 'ospfv3 network point-to-point', 'end', 'show ospfv3 neighbor', 'show ipv6 route ospf', 'ping 2001:db8:20::10', 'write memory'],
    lessonId: 'm3-ospfv3',
  },
  {
    id: 'ospfv3-cu-phap-cu',
    title: 'OSPFv3 bằng cú pháp cũ: DR, cost và hai đường',
    level: 'CCNA',
    summary: 'ipv6 router ospf, ipv6 ospf area, làm DR bằng priority, chọn đường bằng cost.',
    scenario: 'Mạng cũ dùng cú pháp ipv6 router ospf. R1 nối tới R2 và R3, cả hai cùng biết mạng 2001:db8:20::/64. Yêu cầu: R1 làm DR trên đoạn nối R2, và lưu lượng tới 2001:db8:20::/64 đi qua R2, không chia sang R3.',
    topology: '          Gi0/1 --- 2001:db8:12::/64 --- (fe80::2) [R2 2.2.2.2] ---+\n[R1 1.1.1.1]                                                       +--- 2001:db8:20::/64\n          Gi0/2 --- 2001:db8:13::/64 --- (fe80::3) [R3 3.3.3.3] ---+',
    preset: {
      kind: 'router', hostname: 'R1', links: [G1, G2], hosts6: ['2001:db8:12::2', '2001:db8:13::3', '2001:db8:20::10'],
      ospf6Peers: [
        { routerId: '2.2.2.2', ifname: G1, ll: 'fe80::2', area: 0, advertises: ['2001:db8:20::/64'] },
        { routerId: '3.3.3.3', ifname: G2, ll: 'fe80::3', area: 0, advertises: ['2001:db8:20::/64'] },
      ],
      setup: (d) => { d.v6.routing = true; set(d, G1, '2001:DB8:12::1'); set(d, G2, '2001:DB8:13::1'); },
    },
    tasks: [
      { text: 'Tạo "ipv6 router ospf 1" với router-id 1.1.1.1', hint: 'Dấu nhắc đổi thành (config-rtr)#.', check: (d) => d.v6.ospf?.style === 'classic' && d.v6.ospf.rid === '1.1.1.1' },
      { text: 'Bật OSPFv3 vùng 0 trên Gi0/1 và Gi0/2', hint: 'Trên cổng: ipv6 ospf 1 area 0.', check: (d) => I(d, G1).v6?.area === 0 && I(d, G2).v6?.area === 0 },
      { text: 'Hai láng giềng 2.2.2.2 và 3.3.3.3 lên FULL (show ipv6 ospf neighbor)', hint: 'Lúc này cả hai là DR vì router ID lớn hơn 1.1.1.1.', check: (d) => shown(d, 'ospf6nbr') && full(d, '2.2.2.2') && full(d, '3.3.3.3') },
      { text: 'Cho R1 làm DR trên Gi0/1 bằng priority 200', hint: 'ipv6 ospf priority 200 trên Gi0/1. Trên thiết bị thật phải clear ipv6 ospf process thì mới bầu lại; phòng lab bầu lại ngay.', check: (d) => I(d, G1).v6?.pri === 200 && ospf6Dr(d, I(d, G1)).role === 'DR' },
      { text: 'Đặt cost 50 trên Gi0/2 để chỉ dùng đường qua R2', hint: 'ipv6 ospf cost 50 trên Gi0/2. Trước đó hai đường bằng nhau nên bảng có cả hai.', check: (d) => { const r = routes6(d).filter((x) => x.code === 'O'); return I(d, G2).v6?.cost === 50 && r.length === 1 && r[0]!.via === 'FE80::2'; } },
      { text: 'Chạy "show ipv6 ospf interface brief" để đọc cost và vai trò', hint: 'Cột State: DR hoặc BDR. Cột Nbrs F/C: số láng giềng FULL trên tổng số.', check: (d) => shown(d, 'ospf6int') },
      { text: 'Ping 2001:db8:20::10 qua Gi0/1 và lưu cấu hình', hint: 'ping rồi write memory.', check: (d) => via(d, '2001:DB8:20::10', G1) && saved(d) },
    ],
    solution: ['enable', 'configure terminal', 'ipv6 router ospf 1', 'router-id 1.1.1.1', 'interface g0/1', 'ipv6 ospf 1 area 0', 'interface g0/2', 'ipv6 ospf 1 area 0', 'do show ipv6 ospf neighbor', 'do show ipv6 route ospf', 'ipv6 ospf cost 50', 'interface g0/1', 'ipv6 ospf priority 200', 'end', 'show ipv6 ospf interface brief', 'show ipv6 route ospf', 'ping 2001:db8:20::10', 'write memory'],
    lessonId: 'm3-ospfv3',
  },
  {
    id: 'ipv6-su-co',
    title: 'Sự cố IPv6: máy trong LAN không ra ngoài được',
    level: 'Xử lý sự cố',
    summary: 'Địa chỉ cũ còn sót, sai độ dài tiền tố, next hop gõ nhầm, và một lệnh toàn cục bị quên.',
    scenario: 'Hôm qua R1 được đổi sang dải địa chỉ mới. Sáng nay máy trong LAN không ra được bằng IPv6, còn IPv4 bình thường. Theo tài liệu: Gi0/0 là 2001:db8:10::1/64 và chỉ một địa chỉ đó; đường mặc định qua 2001:db8:12::2.',
    topology: 'PC (2001:db8:10::100) --- Gi0/0 [R1] Gi0/1 --- 2001:db8:12::/64 --- (::2) Router lõi --- 2001:db8:ffff::8',
    preset: {
      kind: 'router', hostname: 'R1', links: [G0, G1], hosts6: ['2001:db8:10::100', '2001:db8:12::2', '2001:db8:ffff::8'], v6Links: [{ ifname: G1, ll: 'fe80::2' }],
      setup: (d) => {
        set(d, G0, '2001:DB8:99::1'); set(d, G1, '2001:DB8:12::1');
        I(d, G0).v6!.addrs.push({ ip: '2001:DB8:10::1', len: 128 });
        d.v6.routes = [{ net: '::', len: 0, next: '2001:DB8:21::2', ad: 1 }];
      },
    },
    tasks: [
      { text: 'Xem hiện trạng bằng "show ipv6 interface brief" và "show ipv6 route"', hint: 'Gi0/0 có mấy địa chỉ global? Trong bảng có ::/0 không?', check: (d) => shown(d, 'v6brief') && shown(d, 'v6route') },
      { text: 'Gỡ địa chỉ cũ 2001:db8:99::1/64 khỏi Gi0/0', hint: 'no ipv6 address 2001:db8:99::1/64. Khác IPv4: địa chỉ mới không thay địa chỉ cũ mà được thêm vào.', check: (d) => !I(d, G0).v6?.addrs.some((a) => a.ip === '2001:DB8:99::1') },
      { text: 'Sửa độ dài tiền tố của 2001:db8:10::1 từ /128 thành /64', hint: 'show running-config cho thấy /128. Với /128 thì router không biết LAN nằm ở Gi0/0.', check: (d) => has(d, G0, '2001:DB8:10::1') && I(d, G0).v6!.addrs.length === 1 },
      { text: 'Sửa next hop của đường mặc định', hint: 'Đang trỏ tới 2001:db8:21::2, hai số bị đảo. Gỡ lệnh sai bằng no ipv6 route, rồi thêm 2001:db8:12::2.', check: (d) => route(d, '::', 0, '2001:DB8:12::2', 1) && d.v6.routes.length === 1 },
      { text: 'R1 ping được PC và 2001:db8:ffff::8', hint: 'Nếu hỏng, xem lại show ipv6 route.', check: (d) => pinged(d, '2001:DB8:10::100') && pinged(d, '2001:DB8:FFFF::8') },
      { text: 'Router ping được mà PC vẫn chưa ra được: bật thứ còn thiếu', hint: 'Router tự ping không cần chuyển tiếp gói. Muốn chuyển gói của máy khác thì cần ipv6 unicast-routing.', check: (d) => d.v6.routing },
      { text: 'Lưu cấu hình', hint: 'write memory', check: saved },
    ],
    solution: ['enable', 'show ipv6 interface brief', 'show ipv6 route', 'configure terminal', 'interface g0/0', 'no ipv6 address 2001:db8:99::1/64', 'no ipv6 address 2001:db8:10::1/128', 'ipv6 address 2001:db8:10::1/64', 'exit', 'no ipv6 route ::/0 2001:db8:21::2', 'ipv6 route ::/0 2001:db8:12::2', 'ipv6 unicast-routing', 'end', 'ping 2001:db8:10::100', 'ping 2001:db8:ffff::8', 'write memory'],
    lessonId: 'm3-ipv6',
  },
  {
    id: 'ospfv3-su-co',
    title: 'Sự cố OSPFv3: hai láng giềng không lên',
    level: 'Xử lý sự cố',
    summary: 'Thiếu Router ID, cổng passive, sai vùng, timer lệch và MTU lệch làm kẹt ở EXSTART.',
    scenario: 'R1 vừa được thay mới và dán cấu hình vào. OSPFv3 không có láng giềng nào. R2 và R3 không đổi gì: vùng 0, Hello 10 giây, MTU 1500. R1 không dùng IPv4.',
    topology: '          Gi0/1 --- (fe80::2) [R2 2.2.2.2] --- 2001:db8:20::/64\n[R1]\n          Gi0/2 --- (fe80::3) [R3 3.3.3.3] --- 2001:db8:40::/64',
    preset: {
      kind: 'router', hostname: 'R1', links: [G1, G2], hosts6: ['2001:db8:12::2', '2001:db8:13::3', '2001:db8:20::10', '2001:db8:40::10'],
      ospf6Peers: [
        { routerId: '2.2.2.2', ifname: G1, ll: 'fe80::2', area: 0, advertises: ['2001:db8:20::/64'] },
        { routerId: '3.3.3.3', ifname: G2, ll: 'fe80::3', area: 0, advertises: ['2001:db8:40::/64'] },
      ],
      setup: (d) => {
        d.v6.routing = true;
        set(d, G1, '2001:DB8:12::1'); set(d, G2, '2001:DB8:13::1');
        Object.assign(I(d, G1).v6!, { area: 1, hello: 5 });
        Object.assign(I(d, G2).v6!, { area: 0, mtu: 1400 });
        d.v6.ospf = { pid: 1, style: 'af', passive: [G1], passiveDefault: false, nonPassive: [], refBw: 100 };
      },
    },
    tasks: [
      { text: 'Ping fe80::2 và fe80::3 để chắc lớp 1 và lớp 2 chạy', hint: 'Link-local ping được thì cáp, VLAN và IPv6 trên cổng đều ổn. Lỗi nằm ở OSPF.', check: (d) => pinged(d, 'FE80::2') && pinged(d, 'FE80::3') },
      { text: 'Đặt router-id 1.1.1.1', hint: 'show ospfv3 cho thấy tiến trình chưa chạy. Vào router ospfv3 1 rồi router-id.', check: (d) => d.v6.ospf?.rid === '1.1.1.1' },
      { text: 'Gỡ passive trên Gi0/1', hint: 'show ospfv3 interface g0/1 ghi "No Hellos (Passive interface)". Dùng no passive-interface g0/1 trong address family.', check: (d) => !!d.v6.ospf && !ospf6Passive(d, G1) },
      { text: 'Đưa Gi0/1 về vùng 0', hint: 'Đang là vùng 1. Gõ lại ospfv3 1 ipv6 area 0.', check: (d) => I(d, G1).v6?.area === 0 },
      { text: 'Đưa Hello của Gi0/1 về 10 giây', hint: 'Đang là 5. no ospfv3 hello-interval đưa về mặc định; Dead cũng tự về 40.', check: (d) => (I(d, G1).v6?.hello ?? 10) === 10 },
      { text: 'Láng giềng 3.3.3.3 kẹt ở EXSTART: sửa MTU của Gi0/2', hint: 'Thấy nhau nhưng không đồng bộ được thì so MTU. no ipv6 mtu đưa về 1500.', check: (d) => mtu6(I(d, G2)) === 1500 },
      { text: 'Chạy "show ospfv3 neighbor": cả hai FULL', hint: 'Phải thấy 2.2.2.2 và 3.3.3.3.', check: (d) => shown(d, 'ospf6nbr') && full(d, '2.2.2.2') && full(d, '3.3.3.3') },
      { text: 'Ping 2001:db8:20::10, 2001:db8:40::10 và lưu cấu hình', hint: 'ping cả hai mạng rồi write memory.', check: (d) => pinged(d, '2001:DB8:20::10') && pinged(d, '2001:DB8:40::10') && saved(d) },
    ],
    solution: ['enable', 'ping fe80::2', 'ping fe80::3', 'show ospfv3', 'configure terminal', 'router ospfv3 1', 'router-id 1.1.1.1', 'address-family ipv6 unicast', 'no passive-interface g0/1', 'exit-address-family', 'do show ospfv3 neighbor', 'interface g0/1', 'ospfv3 1 ipv6 area 0', 'no ospfv3 hello-interval', 'interface g0/2', 'no ipv6 mtu', 'end', 'show ospfv3 neighbor', 'ping 2001:db8:20::10', 'ping 2001:db8:40::10', 'write memory'],
    lessonId: 'm3-ospfv3',
  },
];
