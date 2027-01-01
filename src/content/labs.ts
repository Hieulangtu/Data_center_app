import type { Device, Preset } from '../lib/cli/device.ts';
import { findIface, newIface } from '../lib/cli/device.ts';
import { computeRoutes, eigrpNeighbors, eigrpTopology, ifStatus, ospfCost, ospfDr, ospfNeighbors } from '../lib/cli/show.ts';
import { aclPermits, bgpAdvertised, bgpNeighbors, dhcpEval, errDisabled, hsrpInfo, natEval, stpView } from '../lib/cli/extra.ts';
import { ipToInt } from '../lib/cli/net.ts';
import { LABS_IPV6 } from './labs-ipv6.ts';

export interface LabTask { text: string; hint: string; check: (d: Device) => boolean }
export interface Lab {
  id: string;
  title: string;
  level: 'Nền tảng' | 'CCNA' | 'CCNP' | 'Xử lý sự cố';
  summary: string;
  scenario: string;
  topology: string;
  preset: Preset;
  tasks: LabTask[];
  /** Chuỗi lệnh mẫu; bộ kiểm thử bảo đảm chạy hết thì mọi nhiệm vụ đạt. */
  solution: string[];
  lessonId?: string;
}

const I = (d: Device, n: string) => findIface(d, n);
const up = (d: Device, n: string, ip: string, mask: string) => { const i = I(d, n); return !!i && !i.shutdown && i.ip === ip && i.mask === mask; };
const pinged = (d: Device, ip: string) => d.events.includes(`ping:${ip}:ok`);
const shown = (d: Device, what: string) => d.events.includes(`show:${what}`);
const saved = (d: Device) => d.saved && d.startup !== undefined;
const G0 = 'GigabitEthernet0/0';
const G1 = 'GigabitEthernet0/1';

const LABS_CORE: Lab[] = [
  {
    id: 'router-co-ban',
    title: 'Cấu hình cơ bản cho router',
    level: 'Nền tảng',
    summary: 'Đặt tên, mật khẩu, địa chỉ IP, mô tả cổng, biểu ngữ và lưu cấu hình.',
    scenario: 'Router R1 mới lắp ở phòng máy, cấu hình trống. Bạn cần đưa nó vào trạng thái dùng được: cổng LAN văn phòng và cổng nối lên router lõi.',
    topology: 'PC (192.168.10.10) --- Gi0/0 [R1] Gi0/1 --- (10.0.0.2) Router lõi\nGi0/0: 192.168.10.1/24      Gi0/1: 10.0.0.1/30',
    preset: { kind: 'router', hostname: 'Router', links: [G0, G1], hosts: ['192.168.10.10', '10.0.0.2'] },
    tasks: [
      { text: 'Đổi tên thiết bị thành R1', hint: 'Vào chế độ cấu hình rồi dùng "hostname R1".', check: (d) => d.hostname === 'R1' },
      { text: 'Đặt mật khẩu đặc quyền bằng enable secret', hint: '"enable secret <mật khẩu>" ở chế độ config.', check: (d) => !!d.enableSecret },
      { text: 'Gi0/0: IP 192.168.10.1/24, mô tả, bật cổng', hint: 'interface g0/0 rồi ip address, description, no shutdown. Router mặc định tắt cổng.', check: (d) => up(d, G0, '192.168.10.1', '255.255.255.0') && !!I(d, G0)?.desc },
      { text: 'Gi0/1: IP 10.0.0.1 mặt nạ 255.255.255.252, bật cổng', hint: 'Mặt nạ /30 là 255.255.255.252.', check: (d) => up(d, G1, '10.0.0.1', '255.255.255.252') },
      { text: 'Đặt biểu ngữ banner motd', hint: 'banner motd # nội dung #', check: (d) => !!d.banner },
      { text: 'Ping 10.0.0.2 thành công', hint: 'Cần Gi0/1 đã lên và cùng mạng với 10.0.0.2. Ping chạy ở chế độ privileged.', check: (d) => pinged(d, '10.0.0.2') },
      { text: 'Lưu cấu hình vào startup-config', hint: '"write memory" hoặc "copy running-config startup-config".', check: saved },
    ],
    solution: ['enable', 'configure terminal', 'hostname R1', 'enable secret Lab@123', 'interface g0/0', 'description LAN-VAN-PHONG', 'ip address 192.168.10.1 255.255.255.0', 'no shutdown', 'exit', 'interface g0/1', 'ip address 10.0.0.1 255.255.255.252', 'no shutdown', 'exit', 'banner motd #Chi nguoi duoc phep#', 'end', 'ping 10.0.0.2', 'write memory'],
    lessonId: 'm3-ip',
  },
  {
    id: 'vlan-trunk',
    title: 'VLAN và cổng trunk trên switch',
    level: 'CCNA',
    summary: 'Tạo VLAN, gán cổng access, cấu hình trunk giới hạn VLAN, kiểm tra bằng show.',
    scenario: 'Switch SW1 phục vụ hai phòng ban. Phòng Kinh doanh (VLAN 10) dùng Fa0/1 và Fa0/2, phòng IT (VLAN 20) dùng Fa0/3. Gi0/1 là đường lên switch lõi, chỉ cho VLAN 10 và 20 đi qua.',
    topology: 'Fa0/1, Fa0/2 (VLAN 10 SALES)\nFa0/3 (VLAN 20 IT)         [SW1] Gi0/1 === trunk ===> switch lõi',
    preset: { kind: 'switch', hostname: 'SW1', links: ['FastEthernet0/1', 'FastEthernet0/2', 'FastEthernet0/3', G1] },
    tasks: [
      { text: 'Tạo VLAN 10 tên SALES và VLAN 20 tên IT', hint: 'Ở config: "vlan 10" rồi "name SALES".', check: (d) => d.vlans.some((v) => v.id === 10 && v.name === 'SALES') && d.vlans.some((v) => v.id === 20 && v.name === 'IT') },
      { text: 'Fa0/1 và Fa0/2: cổng access thuộc VLAN 10', hint: 'Có thể dùng "interface range fa0/1 - 2". Cần "switchport mode access" và "switchport access vlan 10".', check: (d) => ['FastEthernet0/1', 'FastEthernet0/2'].every((n) => I(d, n)?.swMode === 'access' && I(d, n)?.vlan === 10) },
      { text: 'Fa0/3: cổng access thuộc VLAN 20', hint: 'Tương tự nhưng VLAN 20.', check: (d) => I(d, 'FastEthernet0/3')?.swMode === 'access' && I(d, 'FastEthernet0/3')?.vlan === 20 },
      { text: 'Gi0/1: trunk chỉ cho phép VLAN 10 và 20', hint: '"switchport mode trunk" và "switchport trunk allowed vlan 10,20".', check: (d) => I(d, 'GigabitEthernet0/1')?.swMode === 'trunk' && I(d, 'GigabitEthernet0/1')?.trunkVlans === '10,20' },
      { text: 'Chạy "show vlan brief" để kiểm tra', hint: 'Lệnh show chạy ở chế độ privileged, hoặc dùng "do show vlan brief" khi đang ở config.', check: (d) => shown(d, 'vlan') },
      { text: 'Chạy "show interfaces trunk"', hint: 'Xem VLAN nào được phép và đang hoạt động trên trunk.', check: (d) => shown(d, 'trunk') },
      { text: 'Lưu cấu hình', hint: 'write memory', check: saved },
    ],
    solution: ['enable', 'configure terminal', 'vlan 10', 'name SALES', 'vlan 20', 'name IT', 'exit', 'interface range fa0/1 - 2', 'switchport mode access', 'switchport access vlan 10', 'exit', 'interface fa0/3', 'switchport mode access', 'switchport access vlan 20', 'exit', 'interface g0/1', 'switchport mode trunk', 'switchport trunk allowed vlan 10,20', 'end', 'show vlan brief', 'show interfaces trunk', 'write memory'],
    lessonId: 'm3-vlan',
  },
  {
    id: 'svi-quan-ly',
    title: 'Địa chỉ quản lý cho switch (SVI và default gateway)',
    level: 'CCNA',
    summary: 'Tạo VLAN quản lý, SVI có IP, default gateway, kiểm tra ping tới gateway.',
    scenario: 'Switch SW1 cần được quản trị từ xa. Bạn dùng VLAN 99 làm VLAN quản lý, cổng Fa0/24 nối tới mạng quản lý, gateway là 192.168.99.1.',
    topology: 'Fa0/24 --- mạng quản lý VLAN 99 (gateway 192.168.99.1)\nSW1 Vlan99: 192.168.99.10/24',
    preset: { kind: 'switch', hostname: 'SW1', links: ['FastEthernet0/24'], hosts: ['192.168.99.1'] },
    tasks: [
      { text: 'Tạo VLAN 99 tên MGMT', hint: 'vlan 99 rồi name MGMT', check: (d) => d.vlans.some((v) => v.id === 99 && v.name === 'MGMT') },
      { text: 'Fa0/24 là cổng access thuộc VLAN 99', hint: 'switchport mode access và switchport access vlan 99.', check: (d) => I(d, 'FastEthernet0/24')?.swMode === 'access' && I(d, 'FastEthernet0/24')?.vlan === 99 },
      { text: 'SVI Vlan99: 192.168.99.10/24 và bật lên', hint: 'interface vlan 99, ip address, no shutdown. SVI chỉ "up" khi VLAN tồn tại và có cổng hoạt động trong VLAN đó.', check: (d) => up(d, 'Vlan99', '192.168.99.10', '255.255.255.0') },
      { text: 'Đặt default gateway 192.168.99.1', hint: '"ip default-gateway 192.168.99.1" ở config.', check: (d) => d.defaultGateway === '192.168.99.1' },
      { text: 'Ping 192.168.99.1 thành công', hint: 'Xem "show ip interface brief": Vlan99 phải up/up.', check: (d) => pinged(d, '192.168.99.1') },
    ],
    solution: ['enable', 'configure terminal', 'vlan 99', 'name MGMT', 'exit', 'interface fa0/24', 'switchport mode access', 'switchport access vlan 99', 'exit', 'interface vlan 99', 'ip address 192.168.99.10 255.255.255.0', 'no shutdown', 'exit', 'ip default-gateway 192.168.99.1', 'end', 'ping 192.168.99.1'],
    lessonId: 'm3-vlan',
  },
  {
    id: 'dinh-tuyen-tinh',
    title: 'Định tuyến tĩnh giữa hai mạng',
    level: 'CCNA',
    summary: 'Đặt IP hai cổng, thêm static route, đọc bảng định tuyến, kiểm tra bằng ping.',
    scenario: 'Chi nhánh có mạng 192.168.1.0/24 sau R1. Trụ sở ở mạng 192.168.2.0/24 sau R2 (10.0.0.2). Hai router nối nhau bằng đường 10.0.0.0/30. R1 chưa biết mạng của trụ sở.',
    topology: '192.168.1.0/24 --- Gi0/0 [R1] Gi0/1 --- 10.0.0.0/30 --- (10.0.0.2) [R2] --- 192.168.2.0/24 (host 192.168.2.10)',
    preset: { kind: 'router', hostname: 'R1', links: [G0, G1], hosts: ['192.168.1.10', '10.0.0.2', '192.168.2.10'] },
    tasks: [
      { text: 'Gi0/0: 192.168.1.1/24, bật cổng', hint: 'Router mặc định tắt cổng, cần no shutdown.', check: (d) => up(d, G0, '192.168.1.1', '255.255.255.0') },
      { text: 'Gi0/1: 10.0.0.1/30, bật cổng', hint: '/30 là 255.255.255.252.', check: (d) => up(d, G1, '10.0.0.1', '255.255.255.252') },
      { text: 'Thử ping 192.168.2.10 trước khi có route (sẽ thất bại)', hint: 'Chạy ping để thấy dấu chấm. Đây là cách chẩn đoán đầu tiên.', check: (d) => d.events.includes('ping:192.168.2.10:fail') },
      { text: 'Thêm static route tới 192.168.2.0/24 qua 10.0.0.2', hint: '"ip route 192.168.2.0 255.255.255.0 10.0.0.2"', check: (d) => d.routes.some((r) => r.net === '192.168.2.0' && r.mask === '255.255.255.0' && r.next === '10.0.0.2') },
      { text: 'Chạy "show ip route" và tìm dòng S', hint: 'Mã S là route tĩnh, [1/0] là AD 1 và metric 0.', check: (d) => shown(d, 'route') },
      { text: 'Ping 192.168.2.10 thành công', hint: 'Nếu vẫn thất bại, xem lại IP và trạng thái cổng.', check: (d) => pinged(d, '192.168.2.10') },
    ],
    solution: ['enable', 'configure terminal', 'interface g0/0', 'ip address 192.168.1.1 255.255.255.0', 'no shutdown', 'exit', 'interface g0/1', 'ip address 10.0.0.1 255.255.255.252', 'no shutdown', 'end', 'ping 192.168.2.10', 'configure terminal', 'ip route 192.168.2.0 255.255.255.0 10.0.0.2', 'end', 'show ip route', 'ping 192.168.2.10'],
    lessonId: 'm3-routing',
  },
  {
    id: 'ospf-don-vung',
    title: 'OSPF đơn vùng (single-area)',
    level: 'CCNA',
    summary: 'Bật OSPF, khai báo network và wildcard, passive-interface, kiểm tra neighbor và route học được.',
    scenario: 'R1 đã có IP. Router lõi R2 (router-id 2.2.2.2) chạy OSPF vùng 0 và quảng bá mạng 192.168.2.0/24. Bạn bật OSPF trên R1 sao cho hai bên kết nối neighbor, nhưng không gửi hello ra cổng LAN người dùng.',
    topology: '192.168.1.0/24 --- Gi0/0 [R1] Gi0/1 --- 10.0.12.0/30 --- (10.0.12.2) [R2 2.2.2.2] --- 192.168.2.0/24',
    preset: {
      kind: 'router', hostname: 'R1', links: [G0, G1], hosts: ['192.168.1.10', '10.0.12.2', '192.168.2.10'],
      ospfPeers: [{ routerId: '2.2.2.2', ifname: G1, peerIp: '10.0.12.2', area: 0, advertises: ['192.168.2.0/24'] }],
      setup: (d) => {
        const a = I(d, G0)!; a.ip = '192.168.1.1'; a.mask = '255.255.255.0'; a.shutdown = false;
        const b = I(d, G1)!; b.ip = '10.0.12.1'; b.mask = '255.255.255.252'; b.shutdown = false;
      },
    },
    tasks: [
      { text: 'Bật OSPF process 1 với router-id 1.1.1.1', hint: '"router ospf 1" rồi "router-id 1.1.1.1".', check: (d) => d.ospf?.pid === 1 && d.ospf?.routerId === '1.1.1.1' },
      { text: 'Khai báo mạng 192.168.1.0 (wildcard 0.0.0.255) vào area 0', hint: 'network 192.168.1.0 0.0.0.255 area 0. Wildcard là phần bù của mặt nạ.', check: (d) => !!d.ospf?.nets.some((n) => n.net === '192.168.1.0' && n.wild === '0.0.0.255' && n.area === 0) },
      { text: 'Khai báo mạng 10.0.12.0 (wildcard 0.0.0.3) vào area 0', hint: '/30 có wildcard 0.0.0.3.', check: (d) => !!d.ospf?.nets.some((n) => n.net === '10.0.12.0' && n.wild === '0.0.0.3' && n.area === 0) },
      { text: 'Đặt Gi0/0 là passive-interface', hint: 'passive-interface g0/0: vẫn quảng bá mạng nhưng không gửi hello ra cổng người dùng.', check: (d) => !!d.ospf?.passive.includes(G0) },
      { text: 'Neighbor 2.2.2.2 ở trạng thái FULL (show ip ospf neighbor)', hint: 'Phải khớp area, cổng không passive, đã khai báo network cho cổng nối R2.', check: (d) => ospfNeighbors(d).length > 0 && shown(d, 'ospfnbr') },
      { text: 'Ping 192.168.2.10 qua route học bằng OSPF', hint: 'Xem "show ip route": dòng O.', check: (d) => pinged(d, '192.168.2.10') },
    ],
    solution: ['enable', 'configure terminal', 'router ospf 1', 'router-id 1.1.1.1', 'network 192.168.1.0 0.0.0.255 area 0', 'network 10.0.12.0 0.0.0.3 area 0', 'passive-interface g0/0', 'end', 'show ip ospf neighbor', 'show ip route', 'ping 192.168.2.10'],
    lessonId: 'm3-routing',
  },
  {
    id: 'ssh-bao-mat',
    title: 'Bảo mật truy cập quản trị: SSH thay Telnet',
    level: 'CCNA',
    summary: 'Tên miền, tài khoản cục bộ, khóa RSA, SSH v2, vty chỉ SSH, mã hóa mật khẩu.',
    scenario: 'Router R1 sắp đưa vào mạng thật. Quy định công ty: chỉ quản trị qua SSH phiên bản 2 bằng tài khoản cục bộ, không Telnet, mật khẩu không lưu rõ trong cấu hình.',
    topology: 'Máy quản trị ---> Gi0/0 [R1] (mô phỏng chỉ kiểm tra cấu hình)',
    preset: { kind: 'router', hostname: 'Router', links: [G0] },
    tasks: [
      { text: 'Đổi tên thiết bị thành R1 và đặt ip domain-name lab.local', hint: 'Khóa RSA cần có hostname và domain.', check: (d) => d.hostname === 'R1' && d.domain === 'lab.local' },
      { text: 'Tạo tài khoản admin với secret', hint: '"username admin secret <mật khẩu>".', check: (d) => d.users.some((u) => u.name === 'admin') },
      { text: 'Tạo khóa RSA', hint: '"crypto key generate rsa modulus 2048".', check: (d) => d.rsa },
      { text: 'Bật SSH phiên bản 2', hint: 'ip ssh version 2', check: (d) => d.sshVersion === 2 },
      { text: 'Line vty: login local và chỉ cho SSH', hint: 'line vty 0 4, login local, transport input ssh.', check: (d) => d.vty.login === 'local' && d.vty.transport === 'ssh' },
      { text: 'Đặt enable secret và bật service password-encryption', hint: 'Hai lệnh ở config toàn cục.', check: (d) => !!d.enableSecret && d.passEnc },
      { text: 'Chạy "show ip ssh" xác nhận và lưu cấu hình', hint: 'show ip ssh, rồi write memory.', check: (d) => d.rsa && saved(d) },
    ],
    solution: ['enable', 'configure terminal', 'hostname R1', 'ip domain-name lab.local', 'username admin secret Adm1n@Lab', 'crypto key generate rsa modulus 2048', 'ip ssh version 2', 'line vty 0 4', 'login local', 'transport input ssh', 'exit', 'enable secret En@ble123', 'service password-encryption', 'end', 'show ip ssh', 'write memory'],
    lessonId: 'm3-security',
  },
  {
    id: 'acl-mo-rong',
    title: 'ACL mở rộng: chặn Telnet tới máy chủ',
    level: 'CCNA',
    summary: 'Viết ACL có tên, thứ tự rule, permit cuối, áp dụng đúng cổng và chiều.',
    scenario: 'Mạng người dùng 192.168.1.0/24 không được Telnet (TCP 23) tới máy chủ 10.10.10.5, nhưng mọi lưu lượng khác vẫn bình thường. Áp ACL càng gần nguồn càng tốt.',
    topology: '192.168.1.0/24 --- Gi0/0 [R1] Gi0/1 --- 10.10.10.0/24 (máy chủ 10.10.10.5)',
    preset: {
      kind: 'router', hostname: 'R1', links: [G0, G1],
      setup: (d) => {
        const a = I(d, G0)!; a.ip = '192.168.1.1'; a.mask = '255.255.255.0'; a.shutdown = false;
        const b = I(d, G1)!; b.ip = '10.10.10.1'; b.mask = '255.255.255.0'; b.shutdown = false;
      },
    },
    tasks: [
      { text: 'Tạo ACL mở rộng tên NO-TELNET', hint: '"ip access-list extended NO-TELNET".', check: (d) => d.acls.some((a) => a.name === 'NO-TELNET' && a.kind === 'extended') },
      { text: 'Rule deny: TCP từ 192.168.1.0/24 tới host 10.10.10.5 cổng 23', hint: 'deny tcp 192.168.1.0 0.0.0.255 host 10.10.10.5 eq 23', check: (d) => !!d.acls.find((a) => a.name === 'NO-TELNET')?.rules.some((r) => /^deny tcp 192\.168\.1\.0 0\.0\.0\.255 host 10\.10\.10\.5 eq (23|telnet)$/.test(r)) },
      { text: 'Rule cuối: permit ip any any, sau rule deny', hint: 'ACL có "deny any" ngầm ở cuối, nên phải có permit rõ ràng. Thứ tự rule rất quan trọng.', check: (d) => { const r = d.acls.find((a) => a.name === 'NO-TELNET')?.rules ?? []; const di = r.findIndex((x) => x.startsWith('deny')); const pi = r.lastIndexOf('permit ip any any'); return di >= 0 && pi > di; } },
      { text: 'Áp ACL vào Gi0/0 chiều vào (in)', hint: 'interface g0/0, ip access-group NO-TELNET in.', check: (d) => I(d, G0)?.aclIn === 'NO-TELNET' },
      { text: 'Chạy "show access-lists"', hint: 'Xem các rule và số thứ tự.', check: (d) => d.events.includes('show:acl') },
    ],
    solution: ['enable', 'configure terminal', 'ip access-list extended NO-TELNET', 'deny tcp 192.168.1.0 0.0.0.255 host 10.10.10.5 eq 23', 'permit ip any any', 'exit', 'interface g0/0', 'ip access-group NO-TELNET in', 'end', 'show access-lists'],
    lessonId: 'm3-security',
  },
  {
    id: 'port-security',
    title: 'Port security trên cổng người dùng',
    level: 'CCNA',
    summary: 'Giới hạn số địa chỉ MAC trên cổng access và chọn hành động khi vi phạm.',
    scenario: 'Hai cổng Fa0/1 và Fa0/2 nối máy người dùng. Mỗi cổng chỉ cho tối đa 2 địa chỉ MAC, học tự động (sticky), khi vi phạm thì chỉ ghi nhận (restrict) để không cắt cả cổng.',
    topology: 'Fa0/1, Fa0/2 --- máy người dùng       [SW1]',
    preset: { kind: 'switch', hostname: 'SW1', links: ['FastEthernet0/1', 'FastEthernet0/2'] },
    tasks: [
      { text: 'Fa0/1 và Fa0/2 là cổng access', hint: 'Port security chỉ bật được trên cổng access hoặc trunk tĩnh. Dùng interface range.', check: (d) => ['FastEthernet0/1', 'FastEthernet0/2'].every((n) => I(d, n)?.swMode === 'access') },
      { text: 'Bật port-security trên cả hai cổng', hint: 'switchport port-security', check: (d) => ['FastEthernet0/1', 'FastEthernet0/2'].every((n) => I(d, n)?.ps.enabled) },
      { text: 'Giới hạn tối đa 2 địa chỉ MAC', hint: 'switchport port-security maximum 2', check: (d) => ['FastEthernet0/1', 'FastEthernet0/2'].every((n) => I(d, n)?.ps.max === 2) },
      { text: 'Hành động vi phạm: restrict', hint: 'switchport port-security violation restrict', check: (d) => ['FastEthernet0/1', 'FastEthernet0/2'].every((n) => I(d, n)?.ps.violation === 'restrict') },
      { text: 'Bật học MAC sticky', hint: 'switchport port-security mac-address sticky', check: (d) => ['FastEthernet0/1', 'FastEthernet0/2'].every((n) => I(d, n)?.ps.sticky) },
      { text: 'Chạy "show port-security"', hint: 'Xem bảng tóm tắt các cổng.', check: (d) => shown(d, 'portsec') },
    ],
    solution: ['enable', 'configure terminal', 'interface range fa0/1 - 2', 'switchport mode access', 'switchport port-security', 'switchport port-security maximum 2', 'switchport port-security violation restrict', 'switchport port-security mac-address sticky', 'end', 'show port-security'],
    lessonId: 'm3-security',
  },
  {
    id: 'su-co-mat-ket-noi',
    title: 'Xử lý sự cố: chi nhánh không ping được trụ sở',
    level: 'Xử lý sự cố',
    summary: 'Cấu hình có lỗi ẩn. Dùng show để tìm lỗi lớp 1, lớp 3 và định tuyến, rồi sửa.',
    scenario: 'Ticket: "Máy ở chi nhánh (192.168.1.10) không truy cập được trụ sở (192.168.2.10)". Router R1 của chi nhánh đã có cấu hình nhưng có lỗi. Đừng đoán, hãy đi từ dưới lên: cổng, IP, route.',
    topology: '192.168.1.0/24 --- Gi0/0 [R1] Gi0/1 --- 10.0.0.0/30 --- (10.0.0.2) [R2] --- 192.168.2.0/24',
    preset: {
      kind: 'router', hostname: 'R1', links: [G0, G1], hosts: ['192.168.1.10', '10.0.0.2', '192.168.2.10'],
      setup: (d) => {
        const a = I(d, G0)!; a.ip = '192.168.1.1'; a.mask = '255.255.255.0'; a.shutdown = true;
        const b = I(d, G1)!; b.ip = '10.0.0.5'; b.mask = '255.255.255.252'; b.shutdown = false;
        d.routes.push({ net: '192.168.2.0', mask: '255.255.255.0', next: '10.0.0.2', ad: 1 });
        d.enableSecret = 'Lab@123';
      },
    },
    tasks: [
      { text: 'Chạy "show ip interface brief" để xem trạng thái cổng', hint: 'Tìm cổng "administratively down".', check: (d) => shown(d, 'ipbrief') },
      { text: 'Bật lại cổng LAN Gi0/0 (đang bị tắt)', hint: 'no shutdown trên Gi0/0.', check: (d) => !!I(d, G0) && !I(d, G0)!.shutdown },
      { text: 'Sửa IP Gi0/1 thành 10.0.0.1/30 (đang sai mạng)', hint: 'Cổng 10.0.0.5/30 nằm khác mạng với 10.0.0.2/30, nên next hop không phân giải được và route tĩnh không vào bảng.', check: (d) => up(d, G1, '10.0.0.1', '255.255.255.252') },
      { text: 'Ping 192.168.2.10 thành công', hint: 'Sau khi sửa IP, xem "show ip route" thấy dòng S.', check: (d) => pinged(d, '192.168.2.10') },
      { text: 'Lưu cấu hình đã sửa', hint: 'write memory', check: saved },
    ],
    solution: ['enable', 'show ip interface brief', 'configure terminal', 'interface g0/0', 'no shutdown', 'exit', 'interface g0/1', 'ip address 10.0.0.1 255.255.255.252', 'end', 'show ip route', 'ping 192.168.2.10', 'write memory'],
    lessonId: 'm3-trouble',
  },
];

const setIf = (d: Device, n: string, ip: string, mask: string) => { const i = I(d, n)!; i.ip = ip; i.mask = mask; i.shutdown = false; };
const G2 = 'GigabitEthernet0/2';
const pingedV = (d: Device, vrf: string, ip: string, ok = true) => d.events.includes(`pingv:${vrf}:${ip}:${ok ? 'ok' : 'fail'}`);
const tu0 = (d: Device) => I(d, 'Tunnel0');
const tuUp = (d: Device) => { const t = tu0(d); return !!t && ifStatus(d, t).proto === 'up'; };
const installed = (d: Device, net: string) => eigrpTopology(d).find((e) => e.net === net)?.paths.filter((p) => p.installed).length ?? 0;
const ospfBase = (nets: { net: string; wild: string; area: number }[], passive: string[] = []) => ({ pid: 1, routerId: '1.1.1.1', nets, passive, defaultOriginate: false, passiveDefault: false, nonPassive: [] as string[], refBw: 100, stubAreas: [] as number[] });

export const LABS_CCNP: Lab[] = [
  {
    id: 'ospf-nhieu-vung',
    title: 'OSPF nhiều vùng: R1 là ABR giữa vùng 0 và vùng 1',
    level: 'CCNP',
    summary: 'Khai báo hai vùng trên một router để nó trở thành ABR, kiểm tra hai neighbor, đọc show ip ospf và cơ sở dữ liệu LSA.',
    scenario: 'R1 nối với R2 (router-id 2.2.2.2) ở vùng 0 và R3 (router-id 3.3.3.3) ở vùng 1. R2 quảng bá 192.168.2.0/24, R3 quảng bá 192.168.3.0/24. R1 đã có IP; bạn cấu hình OSPF để R1 đứng giữa hai vùng.',
    topology: '192.168.3.0/24 -- [R3 3.3.3.3] --- (10.0.13.2)  Gi0/2 [R1] Gi0/1  (10.0.12.2) --- [R2 2.2.2.2] -- 192.168.2.0/24\n   vùng 1: 10.0.13.0/30                          vùng 0: 10.0.12.0/30',
    preset: {
      kind: 'router', hostname: 'R1', links: [G1, G2], hosts: ['10.0.12.2', '10.0.13.2', '192.168.2.10', '192.168.3.10'],
      ospfPeers: [
        { routerId: '2.2.2.2', ifname: G1, peerIp: '10.0.12.2', area: 0, advertises: ['192.168.2.0/24'] },
        { routerId: '3.3.3.3', ifname: G2, peerIp: '10.0.13.2', area: 1, advertises: ['192.168.3.0/24'] },
      ],
      setup: (d) => { setIf(d, G1, '10.0.12.1', '255.255.255.252'); setIf(d, G2, '10.0.13.1', '255.255.255.252'); },
    },
    tasks: [
      { text: 'Bật OSPF process 1 với router-id 1.1.1.1', hint: 'router ospf 1 rồi router-id 1.1.1.1.', check: (d) => d.ospf?.pid === 1 && d.ospf?.routerId === '1.1.1.1' },
      { text: 'Đưa liên kết 10.0.12.0/30 (wildcard 0.0.0.3) vào vùng 0', hint: 'network 10.0.12.0 0.0.0.3 area 0', check: (d) => !!d.ospf?.nets.some((n) => n.net === '10.0.12.0' && n.wild === '0.0.0.3' && n.area === 0) },
      { text: 'Đưa liên kết 10.0.13.0/30 vào vùng 1', hint: 'network 10.0.13.0 0.0.0.3 area 1. Một router có cổng ở hai vùng, trong đó có vùng 0, là ABR.', check: (d) => !!d.ospf?.nets.some((n) => n.net === '10.0.13.0' && n.wild === '0.0.0.3' && n.area === 1) },
      { text: 'Cả hai neighbor (2.2.2.2 và 3.3.3.3) lên trạng thái FULL', hint: 'Chạy show ip ospf neighbor. Hai bên phải cùng vùng, cùng loại vùng và hello timer.', check: (d) => ospfNeighbors(d).length === 2 && shown(d, 'ospfnbr') },
      { text: 'Chạy "show ip ospf" và tìm dòng "area border router"', hint: 'Lệnh này cho biết router có là ABR không và có bao nhiêu vùng.', check: (d) => shown(d, 'ospfgen') && (d.ospf?.nets.some((n) => n.area === 0) ?? false) && (d.ospf?.nets.some((n) => n.area === 1) ?? false) },
      { text: 'Chạy "show ip ospf database" để xem LSA loại 1 theo từng vùng', hint: 'Mỗi vùng có cơ sở dữ liệu riêng. Router LSA (loại 1) chỉ lan trong vùng của nó.', check: (d) => shown(d, 'ospfdb') },
      { text: 'Ping được 192.168.2.10 (vùng 0) và 192.168.3.10 (vùng 1)', hint: 'Cả hai route đều là mã O trong show ip route.', check: (d) => pinged(d, '192.168.2.10') && pinged(d, '192.168.3.10') },
    ],
    solution: ['enable', 'configure terminal', 'router ospf 1', 'router-id 1.1.1.1', 'network 10.0.12.0 0.0.0.3 area 0', 'network 10.0.13.0 0.0.0.3 area 1', 'end', 'show ip ospf neighbor', 'show ip ospf', 'show ip ospf database', 'show ip route', 'ping 192.168.2.10', 'ping 192.168.3.10'],
    lessonId: 'm3-ospf-adv',
  },
  {
    id: 'ospf-stub',
    title: 'OSPF vùng stub: cờ phải khớp hai đầu',
    level: 'CCNP',
    summary: 'Neighbor không lên vì lệch cờ stub; sau khi sửa thấy route liên vùng (O IA) và route mặc định thay cho LSA ngoài.',
    scenario: 'Chi nhánh R1 là router nội bộ trong vùng 1. ABR R2 (2.2.2.2) đã cấu hình vùng 1 là stub, nên gửi vào đó route liên vùng và một route mặc định. R1 chưa biết gì về cờ stub.',
    topology: '192.168.1.0/24 --- Gi0/0 [R1] Gi0/1 --- 10.0.12.0/30 --- (10.0.12.2) [R2 ABR 2.2.2.2, vùng 1 stub] --- vùng 0 --- 192.168.2.0/24',
    preset: {
      kind: 'router', hostname: 'R1', links: [G0, G1], hosts: ['10.0.12.2', '192.168.2.10'],
      ospfPeers: [{ routerId: '2.2.2.2', ifname: G1, peerIp: '10.0.12.2', area: 1, advertises: [], interArea: ['192.168.2.0/24', '0.0.0.0/0'], stub: true }],
      setup: (d) => { setIf(d, G0, '192.168.1.1', '255.255.255.0'); setIf(d, G1, '10.0.12.1', '255.255.255.252'); },
    },
    tasks: [
      { text: 'Bật OSPF process 1, router-id 1.1.1.1, đưa 10.0.12.0/30 vào vùng 1', hint: 'router ospf 1; router-id 1.1.1.1; network 10.0.12.0 0.0.0.3 area 1.', check: (d) => d.ospf?.routerId === '1.1.1.1' && !!d.ospf?.nets.some((n) => n.net === '10.0.12.0' && n.wild === '0.0.0.3' && n.area === 1) },
      { text: 'Đưa LAN 192.168.1.0/24 vào vùng 1 và đặt Gi0/0 là passive', hint: 'network 192.168.1.0 0.0.0.255 area 1; passive-interface g0/0.', check: (d) => !!d.ospf?.nets.some((n) => n.net === '192.168.1.0' && n.area === 1) && !!d.ospf?.passive.includes(G0) },
      { text: 'Khai báo vùng 1 là stub để khớp với ABR', hint: 'Ở chế độ router ospf: area 1 stub. Nếu chưa làm, show ip ospf neighbor trống vì cờ stub lệch nhau.', check: (d) => !!d.ospf?.stubAreas.includes(1) },
      { text: 'Neighbor 2.2.2.2 lên FULL', hint: 'show ip ospf neighbor.', check: (d) => ospfNeighbors(d).length > 0 && shown(d, 'ospfnbr') },
      { text: 'Chạy "show ip route ospf" và tìm dòng "O IA" cùng route mặc định', hint: 'Trong vùng stub không có LSA loại 5, thay vào đó ABR đưa vào một route mặc định.', check: (d) => shown(d, 'route') && ospfNeighbors(d).length > 0 },
      { text: 'Ping 192.168.2.10 thành công', hint: 'Đi qua route O IA học từ ABR.', check: (d) => pinged(d, '192.168.2.10') },
    ],
    solution: ['enable', 'configure terminal', 'router ospf 1', 'router-id 1.1.1.1', 'network 10.0.12.0 0.0.0.3 area 1', 'network 192.168.1.0 0.0.0.255 area 1', 'passive-interface g0/0', 'area 1 stub', 'end', 'show ip ospf neighbor', 'show ip route ospf', 'ping 192.168.2.10'],
    lessonId: 'm3-ospf-adv',
  },
  {
    id: 'ospf-su-co',
    title: 'Xử lý sự cố: OSPF neighbor không lên (ba lỗi cùng lúc)',
    level: 'Xử lý sự cố',
    summary: 'Cổng passive, sai vùng và lệch hello timer. Dùng show ip ospf interface để tìm từng lỗi.',
    scenario: 'Ticket: "R1 mất route tới 192.168.2.0/24 sau lần đổi cấu hình tối qua". Neighbor 2.2.2.2 (vùng 0, hello mặc định 10 giây) không còn trong bảng. Có nhiều hơn một lỗi, đừng dừng sau lỗi đầu tiên.',
    topology: '192.168.1.0/24 --- Gi0/0 [R1] Gi0/1 --- 10.0.12.0/30 --- (10.0.12.2) [R2 2.2.2.2, vùng 0] --- 192.168.2.0/24',
    preset: {
      kind: 'router', hostname: 'R1', links: [G0, G1], hosts: ['10.0.12.2', '192.168.2.10'],
      ospfPeers: [{ routerId: '2.2.2.2', ifname: G1, peerIp: '10.0.12.2', area: 0, advertises: ['192.168.2.0/24'] }],
      setup: (d) => {
        setIf(d, G0, '192.168.1.1', '255.255.255.0'); setIf(d, G1, '10.0.12.1', '255.255.255.252');
        d.ospf = ospfBase([{ net: '192.168.1.0', wild: '0.0.0.255', area: 0 }, { net: '10.0.12.0', wild: '0.0.0.3', area: 1 }], [G1]);
        I(d, G1)!.ospfHello = 5;
      },
    },
    tasks: [
      { text: 'Chạy "show ip ospf neighbor" để xác nhận bảng trống', hint: 'Bảng trống nghĩa là chưa có neighbor nào.', check: (d) => shown(d, 'ospfnbr') },
      { text: 'Chạy "show ip ospf interface" trên Gi0/1 để xem vùng, timer và passive', hint: 'show ip ospf interface g0/1. Dòng "No Hellos (Passive interface)" và các số Hello, Dead là manh mối.', check: (d) => shown(d, 'ospfint') },
      { text: 'Gỡ passive-interface khỏi Gi0/1', hint: 'Trong router ospf 1: no passive-interface g0/1.', check: (d) => !d.ospf?.passive.includes(G1) },
      { text: 'Sửa vùng: 10.0.12.0/30 thuộc vùng 0 (không còn vùng 1)', hint: 'no network 10.0.12.0 0.0.0.3 area 1 rồi network 10.0.12.0 0.0.0.3 area 0.', check: (d) => !!d.ospf?.nets.some((n) => n.net === '10.0.12.0' && n.area === 0) && !d.ospf?.nets.some((n) => n.net === '10.0.12.0' && n.area === 1) },
      { text: 'Đưa hello timer về mặc định (10 giây)', hint: 'Ở cổng Gi0/1: no ip ospf hello-interval. Hello và dead phải khớp hai đầu.', check: (d) => (I(d, G1)?.ospfHello ?? 10) === 10 },
      { text: 'Neighbor 2.2.2.2 lên FULL và ping 192.168.2.10 thành công', hint: 'Kiểm tra lại show ip ospf neighbor, rồi ping.', check: (d) => ospfNeighbors(d).length > 0 && pinged(d, '192.168.2.10') },
    ],
    solution: ['enable', 'show ip ospf neighbor', 'show ip ospf interface g0/1', 'configure terminal', 'router ospf 1', 'no passive-interface g0/1', 'no network 10.0.12.0 0.0.0.3 area 1', 'network 10.0.12.0 0.0.0.3 area 0', 'exit', 'interface g0/1', 'no ip ospf hello-interval', 'end', 'show ip ospf neighbor', 'ping 192.168.2.10'],
    lessonId: 'm3-ospf-adv',
  },
  {
    id: 'ospf-dr-cost',
    title: 'OSPF: bầu DR/BDR và chỉnh chi phí',
    level: 'CCNP',
    summary: 'Đặt priority, hiểu vì sao DR không tự đổi (không preempt), bầu lại bằng clear ip ospf process, đổi reference bandwidth và cost.',
    scenario: 'Ba router R1, R2, R3 cùng một đoạn Ethernet 10.0.0.0/24. DR hiện là R3 (3.3.3.3), BDR là R2 (2.2.2.2); R1 (1.1.1.1) là DROTHER. Công ty muốn R1 (router mạnh nhất) làm DR, và muốn chi phí OSPF phản ánh đúng liên kết 10 Gb/s.',
    topology: '[R1 1.1.1.1] Gi0/1 ---+--- (10.0.0.2) [R2 2.2.2.2, BDR]\n   10.0.0.1/24       +--- (10.0.0.3) [R3 3.3.3.3, DR]',
    preset: {
      kind: 'router', hostname: 'R1', links: [G0, G1], hosts: ['10.0.0.2', '10.0.0.3', '192.168.2.10', '192.168.3.10'],
      ospfPeers: [
        { routerId: '2.2.2.2', ifname: G1, peerIp: '10.0.0.2', area: 0, advertises: ['192.168.2.0/24'] },
        { routerId: '3.3.3.3', ifname: G1, peerIp: '10.0.0.3', area: 0, advertises: ['192.168.3.0/24'] },
      ],
      drSnapshot: { dr: '3.3.3.3', bdr: '2.2.2.2' },
      setup: (d) => {
        setIf(d, G0, '192.168.1.1', '255.255.255.0'); setIf(d, G1, '10.0.0.1', '255.255.255.0');
        d.ospf = ospfBase([{ net: '10.0.0.0', wild: '0.0.0.255', area: 0 }]);
      },
    },
    tasks: [
      { text: 'Chạy "show ip ospf neighbor" và đọc vai trò (DR, BDR, DROTHER)', hint: 'R3 là FULL/DR, R2 là FULL/BDR; bạn là DROTHER nên chỉ FULL với DR và BDR.', check: (d) => shown(d, 'ospfnbr') },
      { text: 'Đặt priority 200 trên Gi0/1', hint: 'interface g0/1 rồi ip ospf priority 200. Priority 0 nghĩa là không bao giờ làm DR.', check: (d) => I(d, G1)?.ospfPri === 200 },
      { text: 'Làm cho R1 trở thành DR (cần bầu lại, vì DR đang có không bị thay)', hint: 'Đổi priority chưa đổi DR. Ở chế độ privileged: clear ip ospf process. Rồi kiểm tra show ip ospf interface g0/1.', check: (d) => ospfDr(d, I(d, G1)!).role === 'DR' },
      { text: 'Đặt auto-cost reference-bandwidth 10000 để cổng 1 Gb/s có cost 10', hint: 'Trong router ospf 1. Phải đặt giống nhau trên mọi router trong miền.', check: (d) => d.ospf?.refBw === 10000 },
      { text: 'Chạy "show ip ospf interface brief" và kiểm tra Cost, State', hint: 'Cột State phải là DR; cột Cost phải là 10.', check: (d) => shown(d, 'ospfint') && !!I(d, G1) && ospfCost(d, I(d, G1)!) === 10 },
    ],
    solution: ['enable', 'show ip ospf neighbor', 'configure terminal', 'interface g0/1', 'ip ospf priority 200', 'exit', 'router ospf 1', 'auto-cost reference-bandwidth 10000', 'end', 'clear ip ospf process', 'show ip ospf interface brief'],
    lessonId: 'm3-ospf-adv',
  },
  {
    id: 'eigrp-co-ban',
    title: 'EIGRP cơ bản: neighbor, topology và route D',
    level: 'CCNP',
    summary: 'Bật EIGRP AS 100, khai báo network, tắt auto-summary, passive-interface, đọc neighbors và topology.',
    scenario: 'R1 đã có IP. Router lõi R2 (10.0.12.2) chạy EIGRP AS 100 và quảng bá 192.168.2.0/24. Bạn bật EIGRP trên R1 sao cho hai bên thành neighbor, không gửi hello ra cổng LAN.',
    topology: '192.168.1.0/24 --- Gi0/0 [R1] Gi0/1 --- 10.0.12.0/30 --- (10.0.12.2) [R2, EIGRP AS 100] --- 192.168.2.0/24',
    preset: {
      kind: 'router', hostname: 'R1', links: [G0, G1], hosts: ['10.0.12.2', '192.168.2.10'],
      eigrpPeers: [{ as: 100, routerId: '2.2.2.2', ifname: G1, peerIp: '10.0.12.2', routes: [{ net: '192.168.2.0/24', fd: 3072, rd: 2816 }] }],
      setup: (d) => { setIf(d, G0, '192.168.1.1', '255.255.255.0'); setIf(d, G1, '10.0.12.1', '255.255.255.252'); },
    },
    tasks: [
      { text: 'Bật EIGRP AS 100 với router-id 1.1.1.1', hint: 'router eigrp 100 rồi eigrp router-id 1.1.1.1.', check: (d) => d.eigrp?.as === 100 && d.eigrp?.routerId === '1.1.1.1' },
      { text: 'Khai báo hai mạng: 192.168.1.0 0.0.0.255 và 10.0.12.0 0.0.0.3', hint: 'network <mạng> <wildcard>. Giống OSPF, wildcard là phần bù của mặt nạ.', check: (d) => !!d.eigrp?.nets.some((n) => n.net === '192.168.1.0' && n.wild === '0.0.0.255') && !!d.eigrp?.nets.some((n) => n.net === '10.0.12.0' && n.wild === '0.0.0.3') },
      { text: 'Tắt tự động tóm tắt (no auto-summary)', hint: 'Trên IOS cũ auto-summary mặc định bật, làm sai route khi có mạng con không liền kề.', check: (d) => d.eigrp?.autoSummary === false },
      { text: 'Đặt Gi0/0 là passive-interface', hint: 'passive-interface g0/0: vẫn quảng bá mạng nhưng không gửi hello ra cổng người dùng.', check: (d) => !!d.eigrp?.passive.includes(G0) },
      { text: 'Chạy "show ip eigrp neighbors" thấy 10.0.12.2', hint: 'Neighbor lên khi cùng AS, cổng không passive và nằm trong network.', check: (d) => eigrpNeighbors(d).length > 0 && shown(d, 'eigrpnbr') },
      { text: 'Chạy "show ip eigrp topology" và đọc FD, RD', hint: 'Dòng (3072/2816) là FD qua neighbor và RD neighbor báo.', check: (d) => shown(d, 'eigrptopo') && eigrpNeighbors(d).length > 0 },
      { text: 'Ping 192.168.2.10 qua route học bằng EIGRP (mã D)', hint: 'show ip route: D có AD 90.', check: (d) => pinged(d, '192.168.2.10') },
    ],
    solution: ['enable', 'configure terminal', 'router eigrp 100', 'eigrp router-id 1.1.1.1', 'network 192.168.1.0 0.0.0.255', 'network 10.0.12.0 0.0.0.3', 'no auto-summary', 'passive-interface g0/0', 'end', 'show ip eigrp neighbors', 'show ip eigrp topology', 'show ip route', 'ping 192.168.2.10'],
    lessonId: 'm3-eigrp',
  },
  {
    id: 'eigrp-su-co',
    title: 'Xử lý sự cố: EIGRP không lên neighbor',
    level: 'Xử lý sự cố',
    summary: 'Sai số AS và khai báo sai mạng. Dùng show ip protocols để phát hiện và dựng lại cấu hình.',
    scenario: 'R1 vừa được thay mới, cấu hình EIGRP do người trước gõ. Không có neighbor nào. R2 chạy AS 100. Tìm lỗi bằng show ip protocols rồi sửa. Lưu ý: không đổi được số AS tại chỗ, phải xóa process và dựng lại.',
    topology: '192.168.1.0/24 --- Gi0/0 [R1] Gi0/1 --- 10.0.12.0/30 --- (10.0.12.2) [R2, EIGRP AS 100] --- 192.168.2.0/24',
    preset: {
      kind: 'router', hostname: 'R1', links: [G0, G1], hosts: ['10.0.12.2', '192.168.2.10'],
      eigrpPeers: [{ as: 100, routerId: '2.2.2.2', ifname: G1, peerIp: '10.0.12.2', routes: [{ net: '192.168.2.0/24', fd: 3072, rd: 2816 }] }],
      setup: (d) => {
        setIf(d, G0, '192.168.1.1', '255.255.255.0'); setIf(d, G1, '10.0.12.1', '255.255.255.252');
        d.eigrp = { as: 200, nets: [{ net: '192.168.1.0', wild: '0.0.0.255' }, { net: '10.0.21.0', wild: '0.0.0.3' }], passive: [], autoSummary: true, variance: 1, maxPaths: 4 };
      },
    },
    tasks: [
      { text: 'Chạy "show ip eigrp neighbors" (bảng trống) rồi "show ip protocols"', hint: 'show ip protocols cho biết số AS và các network đang khai báo.', check: (d) => shown(d, 'eigrpnbr') },
      { text: 'Dựng lại EIGRP với đúng AS 100', hint: 'no router eigrp 200 rồi router eigrp 100.', check: (d) => d.eigrp?.as === 100 },
      { text: 'Khai báo đúng cả hai mạng: 192.168.1.0 0.0.0.255 và 10.0.12.0 0.0.0.3', hint: 'Mạng ở cấu hình cũ là 10.0.21.0, gõ nhầm số.', check: (d) => !!d.eigrp?.nets.some((n) => n.net === '10.0.12.0' && n.wild === '0.0.0.3') && !!d.eigrp?.nets.some((n) => n.net === '192.168.1.0') },
      { text: 'Tắt auto-summary và đặt Gi0/0 passive', hint: 'no auto-summary; passive-interface g0/0.', check: (d) => d.eigrp?.autoSummary === false && !!d.eigrp?.passive.includes(G0) },
      { text: 'Neighbor lên và ping 192.168.2.10 thành công', hint: 'Kiểm tra show ip eigrp neighbors rồi ping.', check: (d) => eigrpNeighbors(d).length > 0 && pinged(d, '192.168.2.10') },
    ],
    solution: ['enable', 'show ip eigrp neighbors', 'show ip protocols', 'configure terminal', 'no router eigrp 200', 'router eigrp 100', 'network 192.168.1.0 0.0.0.255', 'network 10.0.12.0 0.0.0.3', 'no auto-summary', 'passive-interface g0/0', 'end', 'show ip eigrp neighbors', 'ping 192.168.2.10'],
    lessonId: 'm3-eigrp',
  },
  {
    id: 'eigrp-variance',
    title: 'EIGRP: successor, feasible successor và variance',
    level: 'CCNP',
    summary: 'Đọc bảng topology, hiểu điều kiện khả thi (RD < FD), dùng variance để chạy hai đường không bằng nhau.',
    scenario: 'R1 có hai đường lên lõi: qua R2 (10.0.12.2) và qua R3 (10.0.13.2). Tới 192.168.2.0/24: qua R2 FD 3072, qua R3 FD 5120 (RD 2816). Tới 192.168.9.0/24: qua R2 FD 3072, qua R3 FD 6144 nhưng RD 3584 lớn hơn 3072. Hiện R1 chỉ dùng một đường tới mỗi mạng.',
    topology: '192.168.1.0/24 --- Gi0/0 [R1] Gi0/1 --- (10.0.12.2) [R2] --+-- 192.168.2.0/24, 192.168.9.0/24\n                       Gi0/2 --- (10.0.13.2) [R3] --+',
    preset: {
      kind: 'router', hostname: 'R1', links: [G0, G1, G2], hosts: ['10.0.12.2', '10.0.13.2', '192.168.2.10', '192.168.9.10'],
      eigrpPeers: [
        { as: 100, routerId: '2.2.2.2', ifname: G1, peerIp: '10.0.12.2', routes: [{ net: '192.168.2.0/24', fd: 3072, rd: 2816 }, { net: '192.168.9.0/24', fd: 3072, rd: 2816 }] },
        { as: 100, routerId: '3.3.3.3', ifname: G2, peerIp: '10.0.13.2', routes: [{ net: '192.168.2.0/24', fd: 5120, rd: 2816 }, { net: '192.168.9.0/24', fd: 6144, rd: 3584 }] },
      ],
      setup: (d) => {
        setIf(d, G0, '192.168.1.1', '255.255.255.0'); setIf(d, G1, '10.0.12.1', '255.255.255.252'); setIf(d, G2, '10.0.13.1', '255.255.255.252');
        d.eigrp = { as: 100, routerId: '1.1.1.1', nets: [{ net: '192.168.1.0', wild: '0.0.0.255' }, { net: '10.0.12.0', wild: '0.0.0.3' }, { net: '10.0.13.0', wild: '0.0.0.3' }], passive: [G0], autoSummary: false, variance: 1, maxPaths: 4 };
      },
    },
    tasks: [
      { text: 'Chạy "show ip eigrp topology" và tìm đường nào là successor, đường nào là feasible successor', hint: 'Tới 192.168.2.0/24 cả hai đường đều có RD 2816 nhỏ hơn FD tốt nhất 3072 nên đều khả thi. Tới 192.168.9.0/24 chỉ có đường qua R2.', check: (d) => shown(d, 'eigrptopo') },
      { text: 'Chạy "show ip route eigrp": mỗi mạng chỉ có một đường', hint: 'Mặc định chỉ đường có metric nhỏ nhất vào bảng định tuyến.', check: (d) => shown(d, 'route') },
      { text: 'Đặt variance 2 để chạy cả hai đường tới 192.168.2.0/24', hint: 'Trong router eigrp 100: variance 2. 5120 không lớn hơn 2 nhân 3072 = 6144.', check: (d) => d.eigrp?.variance === 2 },
      { text: 'Tới 192.168.2.0/24 có hai đường trong bảng định tuyến', hint: 'show ip route eigrp: dòng thứ hai thụt vào là đường thứ hai.', check: (d) => installed(d, '192.168.2.0') === 2 },
      { text: 'Xác nhận 192.168.9.0/24 vẫn chỉ một đường dù variance 2', hint: 'Đường qua R3 có RD 3584 lớn hơn FD 3072, không phải feasible successor nên variance không áp dụng. Đây là cơ chế chống vòng lặp.', check: (d) => installed(d, '192.168.9.0') === 1 && d.eigrp?.variance === 2 },
    ],
    solution: ['enable', 'show ip eigrp topology', 'show ip route eigrp', 'configure terminal', 'router eigrp 100', 'variance 2', 'end', 'show ip route eigrp', 'show ip eigrp topology'],
    lessonId: 'm3-eigrp',
  },
  {
    id: 'vrf-lite',
    title: 'VRF-lite: hai khách hàng trùng dải 10.0.0.0/24 trên một router',
    level: 'CCNP',
    summary: 'Tạo VRF, gán cổng, đặt IP sau khi gán, route tĩnh trong VRF, ping theo VRF và thấy bảng tách biệt.',
    scenario: 'Router R1 phục vụ hai khách hàng. Cả hai tự đặt mạng 10.0.0.0/24 với máy 10.0.0.2. Khách A ở Gi0/1, khách B ở Gi0/2 (nối thẳng, không qua switch). Khách A còn có mạng 172.16.1.0/24 sau 10.0.0.2. Hai khách tuyệt đối không được thấy nhau.',
    topology: 'Khách A: (10.0.0.2) --- Gi0/1 [R1] Gi0/2 --- (10.0.0.2) Khách B\n         sau 10.0.0.2 của A còn có mạng 172.16.1.0/24 (máy 172.16.1.10)',
    preset: { kind: 'router', hostname: 'R1', links: [G1, G2], hosts: ['10.0.0.2', '172.16.1.10'] },
    tasks: [
      { text: 'Tạo VRF CUST-A (rd 100:1) và CUST-B (rd 100:2)', hint: 'ip vrf CUST-A rồi rd 100:1. RD làm tiền tố địa chỉ khi chạy MPLS VPN; ở VRF-lite nó chỉ mang tính nhận diện.', check: (d) => d.vrfs.some((v) => v.name === 'CUST-A' && v.rd === '100:1') && d.vrfs.some((v) => v.name === 'CUST-B' && v.rd === '100:2') },
      { text: 'Gi0/1 thuộc CUST-A với IP 10.0.0.1/24, bật cổng', hint: 'Gán VRF trước rồi mới đặt IP: ip vrf forwarding CUST-A xóa IP cũ của cổng.', check: (d) => I(d, G1)?.vrf === 'CUST-A' && up(d, G1, '10.0.0.1', '255.255.255.0') },
      { text: 'Gi0/2 thuộc CUST-B với IP 10.0.0.1/24, bật cổng', hint: 'Cùng địa chỉ 10.0.0.1/24 trên một router: chỉ được vì khác VRF.', check: (d) => I(d, G2)?.vrf === 'CUST-B' && up(d, G2, '10.0.0.1', '255.255.255.0') },
      { text: 'Ping 10.0.0.2 theo từng VRF đều thành công', hint: 'ping vrf CUST-A 10.0.0.2 và ping vrf CUST-B 10.0.0.2. Hai lệnh đến hai máy khác nhau cùng địa chỉ.', check: (d) => pingedV(d, 'CUST-A', '10.0.0.2') && pingedV(d, 'CUST-B', '10.0.0.2') },
      { text: 'Ping 10.0.0.2 KHÔNG chỉ VRF (bảng toàn cục) phải thất bại', hint: 'ping 10.0.0.2 chạy trong bảng toàn cục, nơi không có cổng nào. Đây là lỗi hay gặp khi quên chữ "vrf".', check: (d) => d.events.includes('ping:10.0.0.2:fail') },
      { text: 'Route tĩnh trong CUST-A: 172.16.1.0/24 qua 10.0.0.2', hint: 'ip route vrf CUST-A 172.16.1.0 255.255.255.0 10.0.0.2', check: (d) => d.routes.some((r) => r.vrf === 'CUST-A' && r.net === '172.16.1.0' && r.next === '10.0.0.2') },
      { text: 'Từ CUST-A ping 172.16.1.10 thành công, từ CUST-B thất bại', hint: 'CUST-B không có route tới 172.16.1.0/24: bảng của hai khách tách biệt.', check: (d) => pingedV(d, 'CUST-A', '172.16.1.10') && pingedV(d, 'CUST-B', '172.16.1.10', false) },
      { text: 'Chạy "show ip vrf" và "show ip route vrf CUST-A"', hint: 'Hai lệnh kiểm tra gán cổng và bảng định tuyến riêng.', check: (d) => shown(d, 'vrf') && shown(d, 'routevrf:CUST-A') },
    ],
    solution: ['enable', 'configure terminal', 'ip vrf CUST-A', 'rd 100:1', 'exit', 'ip vrf CUST-B', 'rd 100:2', 'exit', 'interface g0/1', 'ip vrf forwarding CUST-A', 'ip address 10.0.0.1 255.255.255.0', 'no shutdown', 'exit', 'interface g0/2', 'ip vrf forwarding CUST-B', 'ip address 10.0.0.1 255.255.255.0', 'no shutdown', 'exit', 'ip route vrf CUST-A 172.16.1.0 255.255.255.0 10.0.0.2', 'end', 'ping vrf CUST-A 10.0.0.2', 'ping vrf CUST-B 10.0.0.2', 'ping 10.0.0.2', 'ping vrf CUST-A 172.16.1.10', 'ping vrf CUST-B 172.16.1.10', 'show ip vrf', 'show ip route vrf CUST-A'],
    lessonId: 'm3-tunnel',
  },
  {
    id: 'gre-tunnel',
    title: 'Đường hầm GRE giữa hai chi nhánh',
    level: 'CCNP',
    summary: 'Tunnel0 với source và destination, route mặc định ra ISP, route tĩnh qua đường hầm, MTU và MSS.',
    scenario: 'R1 (WAN 203.0.113.1/30, ISP 203.0.113.2) cần nối với R2 ở chi nhánh (WAN 198.51.100.2) bằng đường hầm GRE để hai mạng LAN 192.168.1.0/24 và 192.168.2.0/24 thấy nhau. Đường hầm dùng 172.16.0.0/30 (R1 là .1, R2 là .2). R2 đã cấu hình xong.',
    topology: '192.168.1.0/24 -- Gi0/0 [R1] Gi0/1 -- 203.0.113.0/30 -- ISP (203.0.113.2) ... Internet ... [R2 198.51.100.2] -- 192.168.2.0/24\n                      Tunnel0 172.16.0.1/30  ============ GRE ============  172.16.0.2/30',
    preset: {
      kind: 'router', hostname: 'R1', links: [G0, G1], hosts: ['203.0.113.2', '172.16.0.2', '192.168.2.10', '192.168.1.10'],
      greRemotes: [{ addr: '198.51.100.2', expectSource: '203.0.113.1', tunnelIp: '172.16.0.2' }],
      setup: (d) => { setIf(d, G0, '192.168.1.1', '255.255.255.0'); setIf(d, G1, '203.0.113.1', '255.255.255.252'); },
    },
    tasks: [
      { text: 'Route mặc định ra ISP: 0.0.0.0/0 qua 203.0.113.2', hint: 'Đường hầm cần đường underlay tới 198.51.100.2 qua Internet, không phải qua chính đường hầm.', check: (d) => d.routes.some((r) => r.net === '0.0.0.0' && r.mask === '0.0.0.0' && r.next === '203.0.113.2') },
      { text: 'Tunnel0: IP 172.16.0.1/30, source Gi0/1, destination 198.51.100.2', hint: 'interface tunnel 0; ip address 172.16.0.1 255.255.255.252; tunnel source g0/1; tunnel destination 198.51.100.2.', check: (d) => { const t = tu0(d); return !!t && t.ip === '172.16.0.1' && t.mask === '255.255.255.252' && t.tun?.source === G1 && t.tun?.dest === '198.51.100.2'; } },
      { text: 'Chỉnh MTU đường hầm 1400 và adjust-mss 1360', hint: 'GRE thêm khoảng 24 byte tiêu đề. ip mtu 1400 và ip tcp adjust-mss 1360 ngăn gói TCP lớn bị rớt.', check: (d) => tu0(d)?.ipMtu === 1400 && tu0(d)?.mss === 1360 },
      { text: 'Chạy "show ip interface brief": Tunnel0 phải up/up', hint: 'Tunnel lên khi giao diện nguồn up và có route tới địa chỉ đích.', check: (d) => shown(d, 'ipbrief') && tuUp(d) },
      { text: 'Ping 172.16.0.2 (đầu bên kia của đường hầm)', hint: 'GRE không có trạng thái: hai đầu phải trỏ đúng địa chỉ của nhau.', check: (d) => pinged(d, '172.16.0.2') },
      { text: 'Route tĩnh 192.168.2.0/24 qua 172.16.0.2 và ping 192.168.2.10', hint: 'ip route 192.168.2.0 255.255.255.0 172.16.0.2.', check: (d) => d.routes.some((r) => r.net === '192.168.2.0' && r.next === '172.16.0.2') && pinged(d, '192.168.2.10') },
      { text: 'Chạy "show interfaces tunnel 0" và lưu cấu hình', hint: 'Xem source, destination và MTU; rồi write memory.', check: (d) => shown(d, 'tunnel') && saved(d) },
    ],
    solution: ['enable', 'configure terminal', 'ip route 0.0.0.0 0.0.0.0 203.0.113.2', 'interface tunnel 0', 'ip address 172.16.0.1 255.255.255.252', 'tunnel source g0/1', 'tunnel destination 198.51.100.2', 'ip mtu 1400', 'ip tcp adjust-mss 1360', 'exit', 'ip route 192.168.2.0 255.255.255.0 172.16.0.2', 'end', 'show ip interface brief', 'ping 172.16.0.2', 'ping 192.168.2.10', 'show interfaces tunnel 0', 'write memory'],
    lessonId: 'm3-tunnel',
  },
  {
    id: 'gre-su-co',
    title: 'Xử lý sự cố: đường hầm GRE sập, rồi lên mà không thông',
    level: 'Xử lý sự cố',
    summary: 'Route mặc định trỏ vào chính đường hầm (đệ quy), gõ sai tunnel destination, và route trỏ sai next hop.',
    scenario: 'Ticket: "Chi nhánh mất kết nối qua đường hầm GRE sau khi đổi route". Có ba lỗi nối tiếp: sửa xong lỗi này sẽ lộ lỗi sau. Hãy đi từ dưới lên: trạng thái đường hầm, rồi ping đầu bên kia, rồi ping mạng LAN xa.',
    topology: '192.168.1.0/24 -- Gi0/0 [R1] Gi0/1 -- 203.0.113.0/30 -- ISP (203.0.113.2) ... [R2 198.51.100.2] -- 192.168.2.0/24\n                      Tunnel0 172.16.0.1/30  ====== GRE ======  172.16.0.2/30',
    preset: {
      kind: 'router', hostname: 'R1', links: [G0, G1], hosts: ['203.0.113.2', '172.16.0.2', '192.168.2.10'],
      greRemotes: [{ addr: '198.51.100.2', expectSource: '203.0.113.1', tunnelIp: '172.16.0.2' }],
      setup: (d) => {
        setIf(d, G0, '192.168.1.1', '255.255.255.0'); setIf(d, G1, '203.0.113.1', '255.255.255.252');
        const t = newIface('Tunnel0', 'router'); t.shutdown = false; t.link = true; t.ip = '172.16.0.1'; t.mask = '255.255.255.252';
        t.tun = { source: G1, dest: '198.51.100.20' }; t.ipMtu = 1400; t.mss = 1360; d.ifaces.push(t);
        d.routes.push({ net: '0.0.0.0', mask: '0.0.0.0', next: '172.16.0.2', ad: 1 });
        d.routes.push({ net: '192.168.2.0', mask: '255.255.255.0', next: '172.16.0.3', ad: 1 });
      },
    },
    tasks: [
      { text: 'Chạy "show ip interface brief": Tunnel0 đang up/down', hint: 'Cổng up nhưng giao thức down: đường hầm không tìm được đường tới destination.', check: (d) => shown(d, 'ipbrief') },
      { text: 'Gỡ route mặc định trỏ vào đường hầm và thêm route mặc định ra ISP 203.0.113.2', hint: 'Route tới đích của đường hầm mà lại đi qua chính đường hầm gây đệ quy (recursive routing): đường hầm tự sập.', check: (d) => !d.routes.some((r) => r.net === '0.0.0.0' && r.next === '172.16.0.2') && d.routes.some((r) => r.net === '0.0.0.0' && r.next === '203.0.113.2') },
      { text: 'Tunnel0 trở lại up/up', hint: 'Kiểm tra show ip interface brief.', check: (d) => tuUp(d) },
      { text: 'Sửa tunnel destination thành 198.51.100.2 (đang gõ nhầm .20)', hint: 'Đường hầm vẫn up/up dù destination sai vì GRE không có trạng thái; chỉ ping đầu bên kia mới lộ ra. show interfaces tunnel 0 hiển thị destination.', check: (d) => tu0(d)?.tun?.dest === '198.51.100.2' },
      { text: 'Ping 172.16.0.2 thành công', hint: 'Sau khi sửa destination.', check: (d) => pinged(d, '172.16.0.2') },
      { text: 'Sửa route tới 192.168.2.0/24 để dùng next hop 172.16.0.2 (đang trỏ .3)', hint: 'no ip route 192.168.2.0 255.255.255.0 172.16.0.3 rồi thêm lại với .2.', check: (d) => d.routes.some((r) => r.net === '192.168.2.0' && r.next === '172.16.0.2') && !d.routes.some((r) => r.next === '172.16.0.3') },
      { text: 'Ping 192.168.2.10 thành công và lưu cấu hình', hint: 'Cuối cùng là write memory.', check: (d) => pinged(d, '192.168.2.10') && saved(d) },
    ],
    solution: ['enable', 'show ip interface brief', 'show interfaces tunnel 0', 'configure terminal', 'no ip route 0.0.0.0 0.0.0.0 172.16.0.2', 'ip route 0.0.0.0 0.0.0.0 203.0.113.2', 'interface tunnel 0', 'tunnel destination 198.51.100.2', 'exit', 'no ip route 192.168.2.0 255.255.255.0 172.16.0.3', 'ip route 192.168.2.0 255.255.255.0 172.16.0.2', 'end', 'show ip interface brief', 'ping 172.16.0.2', 'ping 192.168.2.10', 'write memory'],
    lessonId: 'm3-tunnel',
  },
];


/* ---------- Lab mở rộng: HSRP, STP, NAT, DHCP, BGP ---------- */

const hs = (d: Device) => I(d, G0)?.hsrp?.find((g) => g.group === 1);
const hsState = (d: Device) => { const i = I(d, G0); const g = hs(d); return i && g ? hsrpInfo(d, i, g) : undefined; };
const FA = (n: number) => `FastEthernet0/${n}`;
const swIf = (d: Device, n: number, mode: 'access' | 'trunk', vlan = 1) => { const i = I(d, FA(n))!; i.swMode = mode; i.vlan = vlan; };
const mkVlans = (d: Device, ids: number[]) => { for (const id of ids) d.vlans.push({ id, name: `VLAN${String(id).padStart(4, '0')}` }); };
const ipN = (s: string) => ipToInt(s) ?? 0;
const bgpEst = (d: Device) => bgpNeighbors(d).some((v) => v.state === 'Established');

const LABS_MORE: Lab[] = [
  {
    id: 'hsrp-co-ban',
    title: 'HSRP: hai router chung một cổng mặc định ảo',
    level: 'CCNA',
    summary: 'Đặt địa chỉ ảo, priority và preempt để R1 trở thành Active. Thấy tận mắt vì sao priority cao hơn mà chưa preempt thì vẫn chỉ là Standby.',
    scenario: 'Hai router R1 (10.0.0.2) và R2 (10.0.0.3) cùng nối vào LAN máy chủ. Các máy chủ trỏ cổng mặc định tới địa chỉ ảo 10.0.0.1. R2 đang là Active (priority 100, không preempt). Bạn cấu hình R1 sao cho R1 thành Active, R2 là Standby dự phòng.',
    topology: '[Máy chủ] --- LAN 10.0.0.0/24 --- Gi0/0 [R1 10.0.0.2] \n                                   --- [R2 10.0.0.3, Active]\nĐịa chỉ ảo (VIP) của nhóm 1: 10.0.0.1',
    preset: {
      kind: 'router', hostname: 'R1', links: [G0],
      hsrpPeers: [{ ifname: G0, group: 1, peerIp: '10.0.0.3', vip: '10.0.0.1', priority: 100, preempt: false, active: true }],
      setup: (d) => { setIf(d, G0, '10.0.0.2', '255.255.255.0'); },
    },
    tasks: [
      { text: 'Trên Gi0/0, khai báo nhóm HSRP 1 với địa chỉ ảo 10.0.0.1', hint: 'interface g0/0, rồi standby 1 ip 10.0.0.1.', check: (d) => hs(d)?.ip === '10.0.0.1' },
      { text: 'Chạy "show standby brief": R1 lúc này chỉ là Standby (R2 đã Active và không bị chiếm vai)', hint: 'Cột State cho biết vai. Priority hai bên đang bằng nhau (100) và R2 đã là Active.', check: (d) => shown(d, 'standbybrief') },
      { text: 'Đặt priority 110 cho nhóm 1', hint: 'standby 1 priority 110. Chỉ đặt priority cao hơn là chưa đủ để giành vai Active.', check: (d) => hs(d)?.priority === 110 },
      { text: 'Bật preempt để router priority cao chiếm lại vai Active', hint: 'standby 1 preempt. Không có preempt, R1 phải chờ đến khi R2 hỏng mới lên.', check: (d) => !!hs(d)?.preempt },
      { text: 'R1 là Active và thấy R2 (10.0.0.3) là Standby', hint: 'show standby brief hoặc show standby.', check: (d) => hsState(d)?.state === 'Active' && hsState(d)?.standby === '10.0.0.3' },
      { text: 'Ping địa chỉ ảo 10.0.0.1 thành công rồi lưu cấu hình', hint: 'Chỉ router Active mới trả lời địa chỉ ảo. Cuối cùng write memory.', check: (d) => pinged(d, '10.0.0.1') && saved(d) },
    ],
    solution: ['enable', 'configure terminal', 'interface g0/0', 'standby 1 ip 10.0.0.1', 'end', 'show standby brief', 'configure terminal', 'interface g0/0', 'standby 1 priority 110', 'standby 1 preempt', 'end', 'show standby brief', 'ping 10.0.0.1', 'write memory'],
    lessonId: 'm3-routing',
  },
  {
    id: 'hsrp-su-co',
    title: 'Sự cố HSRP: cả hai router đều tự nhận là Active',
    level: 'Xử lý sự cố',
    summary: 'R1 không thấy R2 nên tự lên Active, địa chỉ ảo xung đột. Tìm ra lệch số nhóm và lệch phiên bản rồi sửa.',
    scenario: 'Sau đợt thay R1, bên vận hành thấy cả hai router đều báo Active và máy chủ lúc được lúc không. R2 dùng HSRP phiên bản 1, nhóm 1, địa chỉ ảo 10.0.0.1. Hãy xem R1 đang khai báo gì khác.',
    topology: '[Máy chủ] --- LAN 10.0.0.0/24 --- Gi0/0 [R1 10.0.0.2]\n                                   --- [R2 10.0.0.3, nhóm 1, version 1]',
    preset: {
      kind: 'router', hostname: 'R1', links: [G0],
      hsrpPeers: [{ ifname: G0, group: 1, peerIp: '10.0.0.3', vip: '10.0.0.1', priority: 100, preempt: false, active: true, version: 1 }],
      setup: (d) => { setIf(d, G0, '10.0.0.2', '255.255.255.0'); const i = I(d, G0)!; i.hsrp = [{ group: 10, ip: '10.0.0.1', priority: 110, preempt: true }]; i.hsrpVersion = 2; },
    },
    tasks: [
      { text: 'Chạy "show standby brief" và để ý: R1 là Active nhưng Standby là "unknown"', hint: 'Không có router thứ hai nào trong nhóm 10 với phiên bản 2.', check: (d) => shown(d, 'standbybrief') },
      { text: 'Xóa nhóm 10 (số nhóm phải khớp R2, là 1)', hint: 'no standby 10 trên Gi0/0.', check: (d) => !I(d, G0)?.hsrp?.some((g) => g.group === 10) },
      { text: 'Đưa phiên bản HSRP về 1 cho khớp R2', hint: 'standby version 1. Hai router khác phiên bản sẽ không nhận hello của nhau.', check: (d) => (I(d, G0)?.hsrpVersion ?? 1) === 1 },
      { text: 'Tạo nhóm 1 với địa chỉ ảo 10.0.0.1, priority 110 và preempt', hint: 'standby 1 ip 10.0.0.1; standby 1 priority 110; standby 1 preempt.', check: (d) => hs(d)?.ip === '10.0.0.1' && hs(d)?.priority === 110 && !!hs(d)?.preempt },
      { text: 'R1 là Active và thấy R2 (10.0.0.3) là Standby', hint: 'show standby brief.', check: (d) => hsState(d)?.state === 'Active' && hsState(d)?.standby === '10.0.0.3' },
      { text: 'Lưu cấu hình', hint: 'write memory.', check: (d) => saved(d) },
    ],
    solution: ['enable', 'show standby brief', 'configure terminal', 'interface g0/0', 'no standby 10', 'standby version 1', 'standby 1 ip 10.0.0.1', 'standby 1 priority 110', 'standby 1 preempt', 'end', 'show standby brief', 'write memory'],
    lessonId: 'm3-routing',
  },
  {
    id: 'stp-root-bridge',
    title: 'STP: chọn root bridge theo ý bạn',
    level: 'CCNA',
    summary: 'Hiểu vì sao switch có MAC thấp tự thành root, rồi dùng priority hoặc root primary để chọn đúng switch làm root cho từng VLAN.',
    scenario: 'SW1 là switch phân phối, nối lên hai switch khác. Mọi switch để priority mặc định 32768 nên switch có MAC thấp nhất đang làm root, một cổng của SW1 bị chặn. Bạn muốn SW1 làm root cho VLAN 10 và VLAN 20, đồng thời chuyển sang Rapid PVST+.',
    topology: '        [SW-A  MAC 0000.0c00.0001]\n               | Fa0/1 (trunk)\n           [SW1  MAC 0019.5500.0001] --- Fa0/3 (access VLAN 10)\n               | Fa0/2 (trunk)\n        [SW-B  MAC 0000.0c00.0002]',
    preset: {
      kind: 'switch', hostname: 'SW1', links: [FA(1), FA(2), FA(3)],
      stpPeers: [{ ifname: FA(1), mac: '0000.0c00.0001', priority: 32768, cost: 0 }, { ifname: FA(2), mac: '0000.0c00.0002', priority: 32768, cost: 19 }],
      setup: (d) => { mkVlans(d, [10, 20]); swIf(d, 1, 'trunk'); swIf(d, 2, 'trunk'); swIf(d, 3, 'access', 10); },
    },
    tasks: [
      { text: 'Chuyển sang Rapid PVST+', hint: 'spanning-tree mode rapid-pvst ở chế độ cấu hình toàn cục.', check: (d) => d.stp.mode === 'rapid-pvst' },
      { text: 'Làm SW1 thành root bridge của VLAN 10 bằng "root primary"', hint: 'spanning-tree vlan 10 root primary. Lệnh này tự hạ priority xuống thấp hơn root hiện tại.', check: (d) => stpView(d, 10).isRoot },
      { text: 'Đặt priority 4096 cho VLAN 20 (priority phải là bội số của 4096)', hint: 'spanning-tree vlan 20 priority 4096. Thử 4000 để thấy lỗi.', check: (d) => d.stp.prio[20] === 4096 && stpView(d, 20).isRoot },
      { text: 'Chạy "show spanning-tree vlan 10" và thấy "This bridge is the root"', hint: 'Mọi cổng của root bridge đều là Designated, chuyển tiếp (FWD).', check: (d) => shown(d, 'stp') && stpView(d, 10).isRoot },
      { text: 'Chạy "show spanning-tree summary": SW1 là root của cả VLAN 10 và 20', hint: 'Dòng "Root bridge for" liệt kê các VLAN.', check: (d) => shown(d, 'stpsum') && stpView(d, 10).isRoot && stpView(d, 20).isRoot },
      { text: 'Lưu cấu hình', hint: 'write memory.', check: (d) => saved(d) },
    ],
    solution: ['enable', 'show spanning-tree vlan 10', 'configure terminal', 'spanning-tree mode rapid-pvst', 'spanning-tree vlan 10 root primary', 'spanning-tree vlan 20 priority 4096', 'end', 'show spanning-tree vlan 10', 'show spanning-tree summary', 'write memory'],
    lessonId: 'm3-stp',
  },
  {
    id: 'stp-bao-ve-cong',
    title: 'Sự cố STP: switch lạ cắm vào cổng người dùng',
    level: 'Xử lý sự cố',
    summary: 'Một switch lạ (priority 0) cắm vào cổng Fa0/5 và cướp vai root, cổng uplink bị chặn. Dùng PortFast và BPDU guard để cổng người dùng tự khóa.',
    scenario: 'Mạng tầng truy cập chập chờn. Thấy "show spanning-tree vlan 10" báo root nằm ở cổng Fa0/5 của SW1, chỗ chỉ nên có máy tính. Có người cắm một switch cũ có priority 0 vào đó. Root hợp lệ là switch lõi (priority 4096, MAC 0000.0c00.0001) ở cổng Fa0/1.',
    topology: '[Switch lõi  4096 / 0000.0c00.0001] --- Fa0/1 (trunk) [SW1] --- Fa0/2-Fa0/4 (máy tính, VLAN 10)\n                                              --- Fa0/5 <--- [switch lạ  priority 0]',
    preset: {
      kind: 'switch', hostname: 'SW1', links: [FA(1), FA(2), FA(3), FA(4), FA(5)],
      stpPeers: [{ ifname: FA(1), mac: '0000.0c00.0001', priority: 4096, cost: 0 }, { ifname: FA(5), mac: '0000.0000.0bad', priority: 0, cost: 0 }],
      bpduPorts: [FA(5)],
      setup: (d) => { mkVlans(d, [10]); swIf(d, 1, 'trunk'); for (const n of [2, 3, 4, 5]) swIf(d, n, 'access', 10); },
    },
    tasks: [
      { text: 'Chạy "show spanning-tree vlan 10" và tìm cổng gốc (Root) đang trỏ nhầm', hint: 'Root ID có địa chỉ 0000.0000.0bad, cổng Root là Fa0/5, còn Fa0/1 bị Altn BLK.', check: (d) => shown(d, 'stp') },
      { text: 'Bật PortFast mặc định cho các cổng access', hint: 'spanning-tree portfast default. Chỉ áp cho cổng access, không áp cho trunk.', check: (d) => d.stp.pfDefault },
      { text: 'Bật BPDU guard mặc định cho cổng PortFast', hint: 'spanning-tree portfast bpduguard default. Cổng PortFast nhận BPDU sẽ bị err-disabled.', check: (d) => d.stp.bgDefault },
      { text: 'Cổng Fa0/5 chuyển sang err-disabled', hint: 'show interfaces status. Cổng này nhận BPDU từ switch lạ nên tự khóa.', check: (d) => { const i = I(d, FA(5)); return !!i && errDisabled(d, i) && shown(d, 'ifstatus'); } },
      { text: 'Root của VLAN 10 trở lại là switch lõi (0000.0c00.0001)', hint: 'show spanning-tree vlan 10: cổng Fa0/1 là Root FWD.', check: (d) => { const s = stpView(d, 10); return !s.isRoot && s.rootMac === '0000.0c00.0001' && s.rootPort === FA(1); } },
      { text: 'Lưu cấu hình', hint: 'write memory.', check: (d) => saved(d) },
    ],
    solution: ['enable', 'show spanning-tree vlan 10', 'configure terminal', 'spanning-tree portfast default', 'spanning-tree portfast bpduguard default', 'end', 'show interfaces status', 'show spanning-tree vlan 10', 'write memory'],
    lessonId: 'm3-stp',
  },
  {
    id: 'nat-pat',
    title: 'NAT: PAT cho cả LAN và NAT tĩnh cho máy chủ',
    level: 'CCNA',
    summary: 'Cho cả LAN 192.168.10.0/24 ra Internet bằng một địa chỉ công cộng (PAT, overload) và công bố máy chủ nội bộ bằng NAT tĩnh.',
    scenario: 'R1 nối LAN nội bộ (Gi0/0) và ISP (Gi1, mạng 203.0.113.0/29, ISP là .1, R1 là .2). Hai máy 192.168.10.10 và 192.168.10.20 cần ra Internet (đích thử 8.8.8.8), máy chủ 192.168.10.50 cần có địa chỉ công cộng cố định 203.0.113.3.',
    topology: '[Máy 192.168.10.10, .20, .50] --- LAN 192.168.10.0/24 --- Gi0/0 [R1] Gi1 --- 203.0.113.0/29 --- (203.0.113.1) [ISP] --- 8.8.8.8',
    preset: {
      kind: 'router', hostname: 'R1', links: [G0, G1], hosts: ['203.0.113.1', '8.8.8.8'],
      natFlows: [{ src: '192.168.10.10', dst: '8.8.8.8', port: 443 }, { src: '192.168.10.20', dst: '8.8.8.8', port: 443 }],
      setup: (d) => { setIf(d, G0, '192.168.10.1', '255.255.255.0'); setIf(d, G1, '203.0.113.2', '255.255.255.248'); },
    },
    tasks: [
      { text: 'Đặt Gi0/0 là "ip nat inside" và Gi0/1 là "ip nat outside"', hint: 'Vào từng giao diện rồi gõ ip nat inside hoặc ip nat outside.', check: (d) => I(d, G0)?.nat === 'inside' && I(d, G1)?.nat === 'outside' },
      { text: 'Thêm route mặc định ra ISP 203.0.113.1', hint: 'ip route 0.0.0.0 0.0.0.0 203.0.113.1.', check: (d) => d.routes.some((r) => r.net === '0.0.0.0' && r.next === '203.0.113.1') },
      { text: 'Tạo ACL số 1 cho phép 192.168.10.0 với wildcard 0.0.0.255', hint: 'access-list 1 permit 192.168.10.0 0.0.0.255.', check: (d) => aclPermits(d, '1', '192.168.10.10') && aclPermits(d, '1', '192.168.10.200') },
      { text: 'Bật PAT: ACL 1 qua địa chỉ cổng Gi0/1 với overload', hint: 'ip nat inside source list 1 interface g0/1 overload.', check: (d) => d.nat.rules.some((r) => r.acl === '1' && r.iface === G1 && r.overload) },
      { text: 'NAT tĩnh: 192.168.10.50 thành 203.0.113.3', hint: 'ip nat inside source static 192.168.10.50 203.0.113.3.', check: (d) => d.nat.statics.some((s) => s.local === '192.168.10.50' && s.global === '203.0.113.3') },
      { text: 'Chạy "show ip nat translations": hai máy dùng chung 203.0.113.2 nhưng khác số cổng', hint: 'Đó là PAT: địa chỉ công cộng giống nhau, phân biệt bằng cổng.', check: (d) => { if (!shown(d, 'nat')) return false; const e = natEval(d).entries.filter((x) => x.pro === 'tcp'); return e.length >= 2 && e.every((x) => x.ig.startsWith('203.0.113.2:')); } },
      { text: 'Ping 8.8.8.8 thành công và lưu cấu hình', hint: 'Cuối cùng write memory.', check: (d) => pinged(d, '8.8.8.8') && saved(d) },
    ],
    solution: ['enable', 'configure terminal', 'interface g0/0', 'ip nat inside', 'exit', 'interface g0/1', 'ip nat outside', 'exit', 'ip route 0.0.0.0 0.0.0.0 203.0.113.1', 'access-list 1 permit 192.168.10.0 0.0.0.255', 'ip nat inside source list 1 interface g0/1 overload', 'ip nat inside source static 192.168.10.50 203.0.113.3', 'end', 'show ip nat translations', 'show ip nat statistics', 'ping 8.8.8.8', 'write memory'],
    lessonId: 'm3-services',
  },
  {
    id: 'nat-su-co',
    title: 'Sự cố NAT: có máy ra được, có máy không',
    level: 'Xử lý sự cố',
    summary: 'Ba lỗi cùng lúc: thiếu "ip nat outside", ACL wildcard quá hẹp và thiếu overload. Dùng show ip nat statistics để lần ra từng lỗi.',
    scenario: 'Người dùng báo ra Internet không được. Ba máy thử là 192.168.10.10, 192.168.10.20 và 192.168.10.200. Cấu hình NAT đã có sẵn nhưng sai ở nhiều chỗ.',
    topology: '[Máy .10, .20, .200] --- LAN 192.168.10.0/24 --- Gi0/0 [R1] Gi1 --- 203.0.113.0/29 --- (203.0.113.1) [ISP] --- 8.8.8.8',
    preset: {
      kind: 'router', hostname: 'R1', links: [G0, G1], hosts: ['203.0.113.1', '8.8.8.8'],
      natFlows: [{ src: '192.168.10.10', dst: '8.8.8.8' }, { src: '192.168.10.20', dst: '8.8.8.8' }, { src: '192.168.10.200', dst: '8.8.8.8' }],
      setup: (d) => {
        setIf(d, G0, '192.168.10.1', '255.255.255.0'); setIf(d, G1, '203.0.113.2', '255.255.255.248');
        I(d, G0)!.nat = 'inside';
        d.routes.push({ net: '0.0.0.0', mask: '0.0.0.0', next: '203.0.113.1', ad: 1 });
        d.acls.push({ name: '1', kind: 'standard', rules: ['permit 192.168.10.0 0.0.0.127'] });
        d.nat.rules.push({ acl: '1', iface: G1, overload: false });
      },
    },
    tasks: [
      { text: 'Chạy "show ip nat statistics" để xem số Hits và Misses', hint: 'Misses tăng nghĩa là có gói không dịch được.', check: (d) => shown(d, 'natstat') },
      { text: 'Đặt Gi0/1 là "ip nat outside"', hint: 'Phía ISP chưa được đánh dấu outside nên không máy nào được dịch.', check: (d) => I(d, G1)?.nat === 'outside' },
      { text: 'Sửa ACL 1 để phủ cả 192.168.10.200', hint: 'Wildcard 0.0.0.127 chỉ phủ .0 đến .127. Xóa ACL rồi tạo lại với 0.0.0.255.', check: (d) => aclPermits(d, '1', '192.168.10.200') },
      { text: 'Thêm "overload" cho luật NAT để nhiều máy chia sẻ một địa chỉ', hint: 'ip nat inside source list 1 interface g0/1 overload. Không overload thì chỉ một máy được dịch.', check: (d) => d.nat.rules.some((r) => r.acl === '1' && !!r.overload) },
      { text: 'Cả ba máy đều được dịch (không còn lỗi)', hint: 'show ip nat translations thấy ba dòng.', check: (d) => { const r = natEval(d); return r.flows.length === 3 && r.flows.every((f) => f.ok); } },
      { text: 'Lưu cấu hình', hint: 'write memory.', check: (d) => saved(d) },
    ],
    solution: ['enable', 'show ip nat statistics', 'configure terminal', 'interface g0/1', 'ip nat outside', 'exit', 'no access-list 1', 'access-list 1 permit 192.168.10.0 0.0.0.255', 'ip nat inside source list 1 interface g0/1 overload', 'end', 'show ip nat translations', 'write memory'],
    lessonId: 'm3-services',
  },
  {
    id: 'dhcp-relay',
    title: 'DHCP: pool trên router và relay tới máy chủ DHCP',
    level: 'CCNA',
    summary: 'Cấp địa chỉ cho LAN 10 bằng pool trên router (nhớ loại trừ dải tĩnh) và dùng ip helper-address để LAN 20 xin địa chỉ từ máy chủ DHCP ở mạng khác.',
    scenario: 'R1 là gateway của hai LAN. LAN 192.168.10.0/24 (Gi0/0) có hai máy cần địa chỉ từ chính R1; dải .1 đến .10 dành cho thiết bị đặt tĩnh. LAN 192.168.20.0/24 (Gi1) có một máy, địa chỉ do máy chủ DHCP 10.0.0.10 ở mạng máy chủ (Gi2) cấp.',
    topology: '[2 máy] --- 192.168.10.0/24 --- Gi0/0\n[1 máy] --- 192.168.20.0/24 --- Gi1 [R1] Gi2 --- 10.0.0.0/24 --- [Máy chủ DHCP 10.0.0.10]',
    preset: {
      kind: 'router', hostname: 'R1', links: [G0, G1, G2], hosts: ['10.0.0.10'],
      dhcpClients: [{ id: '0100.5056.8a01.01', ifname: G0 }, { id: '0100.5056.8a01.02', ifname: G0 }, { id: '0100.5056.8a02.01', ifname: G1 }],
      dhcpServers: [{ ip: '10.0.0.10', net: '192.168.20.0', mask: '255.255.255.0', router: '192.168.20.1' }],
      setup: (d) => { setIf(d, G0, '192.168.10.1', '255.255.255.0'); setIf(d, G1, '192.168.20.1', '255.255.255.0'); setIf(d, G2, '10.0.0.1', '255.255.255.0'); },
    },
    tasks: [
      { text: 'Loại trừ dải 192.168.10.1 đến 192.168.10.10 khỏi việc cấp phát', hint: 'ip dhcp excluded-address 192.168.10.1 192.168.10.10. Làm TRƯỚC khi tạo pool, nếu không máy đầu tiên có thể nhận đúng địa chỉ của gateway.', check: (d) => d.dhcp.excluded.some((e) => ipN(e.from) <= ipN('192.168.10.1') && ipN(e.to) >= ipN('192.168.10.10')) },
      { text: 'Tạo pool LAN10: network 192.168.10.0/24, default-router 192.168.10.1, dns-server 8.8.8.8', hint: 'ip dhcp pool LAN10, rồi network, default-router, dns-server.', check: (d) => d.dhcp.pools.some((p) => p.net === '192.168.10.0' && p.mask === '255.255.255.0' && p.router === '192.168.10.1' && p.dns === '8.8.8.8') },
      { text: 'Chạy "show ip dhcp binding": hai máy LAN 10 nhận địa chỉ từ .11 trở đi (không trùng gateway)', hint: 'Địa chỉ đầu tiên không bị loại trừ là 192.168.10.11.', check: (d) => { const b = dhcpEval(d).bindings.filter((x) => x.via === 'local'); return shown(d, 'dhcpbind') && b.length === 2 && b.every((x) => ipN(x.ip) >= ipN('192.168.10.11')); } },
      { text: 'Trên Gi0/1 đặt ip helper-address 10.0.0.10', hint: 'Máy ở LAN 20 phát broadcast DHCPDISCOVER; helper-address chuyển nó thành unicast tới máy chủ.', check: (d) => !!I(d, G1)?.helpers?.includes('10.0.0.10') },
      { text: 'Máy ở LAN 20 nhận được địa chỉ qua relay', hint: 'Máy chủ DHCP có pool cho 192.168.20.0/24, nó nhận biết nhờ địa chỉ gateway (giaddr) của giao diện relay.', check: (d) => dhcpEval(d).bindings.some((x) => x.via === 'relay') },
      { text: 'Lưu cấu hình', hint: 'write memory.', check: (d) => saved(d) },
    ],
    solution: ['enable', 'configure terminal', 'ip dhcp excluded-address 192.168.10.1 192.168.10.10', 'ip dhcp pool LAN10', 'network 192.168.10.0 255.255.255.0', 'default-router 192.168.10.1', 'dns-server 8.8.8.8', 'exit', 'interface g0/1', 'ip helper-address 10.0.0.10', 'end', 'show ip dhcp binding', 'show ip dhcp pool', 'write memory'],
    lessonId: 'm3-services',
  },
  {
    id: 'bgp-ebgp',
    title: 'eBGP: kết nối với ISP và quảng bá mạng của mình',
    level: 'CCNP',
    summary: 'Dựng phiên eBGP tới ISP (AS 65002), quảng bá LAN bằng lệnh network, học route của ISP và kiểm tra bằng các lệnh show bgp.',
    scenario: 'Công ty ở AS 65001 có LAN 192.168.1.0/24. ISP (AS 65002, 203.0.113.2) mong chờ phiên BGP từ AS 65001 và sẽ gửi cho ta mạng 198.51.100.0/24 cùng route mặc định.',
    topology: '192.168.1.0/24 --- Gi0/0 [R1 AS 65001] Gi1 --- 203.0.113.0/30 --- (203.0.113.2) [ISP R2 AS 65002] --- 198.51.100.0/24',
    preset: {
      kind: 'router', hostname: 'R1', links: [G0, G1], hosts: ['203.0.113.2', '198.51.100.10'],
      bgpPeers: [{ ip: '203.0.113.2', asn: 65002, expectAs: 65001, advertises: ['198.51.100.0/24', '0.0.0.0/0'] }],
      setup: (d) => { setIf(d, G0, '192.168.1.1', '255.255.255.0'); setIf(d, G1, '203.0.113.1', '255.255.255.252'); },
    },
    tasks: [
      { text: 'Bật BGP AS 65001 với router-id 1.1.1.1', hint: 'router bgp 65001; bgp router-id 1.1.1.1.', check: (d) => d.bgp?.asn === 65001 && d.bgp.routerId === '1.1.1.1' },
      { text: 'Khai báo neighbor 203.0.113.2 ở AS 65002', hint: 'neighbor 203.0.113.2 remote-as 65002. Khác AS nghĩa là eBGP.', check: (d) => !!d.bgp?.neighbors.some((n) => n.ip === '203.0.113.2' && n.remoteAs === 65002) },
      { text: 'Quảng bá 192.168.1.0/24 bằng lệnh network kèm mask', hint: 'network 192.168.1.0 mask 255.255.255.0. Prefix phải có đúng trong bảng định tuyến thì mới được quảng bá.', check: (d) => !!d.bgp?.nets.some((n) => n.net === '192.168.1.0' && n.mask === '255.255.255.0') },
      { text: 'Chạy "show ip bgp summary": neighbor ở trạng thái Established (cột cuối là số prefix nhận được)', hint: 'Nếu cột cuối là Active hoặc Idle thì phiên chưa lên.', check: (d) => shown(d, 'bgpsum') && bgpEst(d) },
      { text: 'Chạy "show ip route bgp" và thấy các route B học từ ISP', hint: 'Mã B, AD 20 cho eBGP.', check: (d) => shown(d, 'route') && bgpEst(d) },
      { text: 'Chạy "show ip bgp neighbors 203.0.113.2 advertised-routes" và thấy 192.168.1.0/24 được gửi đi', hint: 'Đây là lệnh kiểm tra bạn đang quảng bá gì cho ISP.', check: (d) => shown(d, 'bgpadv') && bgpAdvertised(d, computeRoutes(d, undefined, true)).includes('192.168.1.0/24') },
      { text: 'Ping 198.51.100.10 thành công và lưu cấu hình', hint: 'Đi qua route B. Cuối cùng write memory.', check: (d) => pinged(d, '198.51.100.10') && saved(d) },
    ],
    solution: ['enable', 'configure terminal', 'router bgp 65001', 'bgp router-id 1.1.1.1', 'neighbor 203.0.113.2 remote-as 65002', 'network 192.168.1.0 mask 255.255.255.0', 'end', 'show ip bgp summary', 'show ip bgp', 'show ip route bgp', 'show ip bgp neighbors 203.0.113.2 advertised-routes', 'ping 198.51.100.10', 'write memory'],
    lessonId: 'm3-bgp',
  },
  {
    id: 'bgp-su-co',
    title: 'Sự cố BGP: phiên không lên và mạng không được quảng bá',
    level: 'Xử lý sự cố',
    summary: 'Neighbor bị shutdown, khai sai remote-as, và lệnh network gõ sai mask nên prefix không có trong bảng định tuyến.',
    scenario: 'Phiên BGP tới ISP (AS 65002, 203.0.113.2) chưa lên. Sau khi phiên lên, ISP lại báo không thấy mạng 192.168.1.0/24 của ta. Cấu hình hiện có nhiều lỗi nhỏ.',
    topology: '192.168.1.0/24 --- Gi0/0 [R1 AS 65001] Gi1 --- 203.0.113.0/30 --- (203.0.113.2) [ISP AS 65002]',
    preset: {
      kind: 'router', hostname: 'R1', links: [G0, G1], hosts: ['203.0.113.2'],
      bgpPeers: [{ ip: '203.0.113.2', asn: 65002, expectAs: 65001, advertises: ['0.0.0.0/0'] }],
      setup: (d) => {
        setIf(d, G0, '192.168.1.1', '255.255.255.0'); setIf(d, G1, '203.0.113.1', '255.255.255.252');
        d.bgp = { asn: 65001, routerId: '1.1.1.1', neighbors: [{ ip: '203.0.113.2', remoteAs: 65020, shutdown: true }], nets: [{ net: '192.168.1.0', mask: '255.255.255.128' }] };
      },
    },
    tasks: [
      { text: 'Chạy "show ip bgp summary" và đọc trạng thái neighbor', hint: '"Idle (Admin)" nghĩa là neighbor bị shutdown chủ động.', check: (d) => shown(d, 'bgpsum') },
      { text: 'Gỡ shutdown của neighbor 203.0.113.2', hint: 'no neighbor 203.0.113.2 shutdown. Sau đó trạng thái chuyển sang Active vì còn lỗi khác.', check: (d) => !d.bgp?.neighbors.find((n) => n.ip === '203.0.113.2')?.shutdown },
      { text: 'Chạy "show ip bgp neighbors 203.0.113.2" để đọc lý do phiên không lên', hint: 'Ghi chú cho biết remote-as sai: neighbor thật nằm ở AS 65002.', check: (d) => shown(d, 'bgpnbr') },
      { text: 'Sửa remote-as thành 65002', hint: 'IOS không cho đổi remote-as khi neighbor đã tồn tại: no neighbor 203.0.113.2 rồi khai lại.', check: (d) => d.bgp?.neighbors.find((n) => n.ip === '203.0.113.2')?.remoteAs === 65002 },
      { text: 'Phiên BGP lên Established', hint: 'show ip bgp summary.', check: (d) => bgpEst(d) },
      { text: 'Sửa lệnh network thành 192.168.1.0 mask 255.255.255.0 (đang là /25 nên không có trong bảng định tuyến)', hint: 'no network 192.168.1.0 mask 255.255.255.128 rồi thêm lại với /24.', check: (d) => !!d.bgp?.nets.some((n) => n.net === '192.168.1.0' && n.mask === '255.255.255.0') && !d.bgp.nets.some((n) => n.mask === '255.255.255.128') },
      { text: 'Chạy "show ip bgp neighbors 203.0.113.2 advertised-routes" thấy 192.168.1.0/24 và lưu cấu hình', hint: 'Cuối cùng write memory.', check: (d) => shown(d, 'bgpadv') && bgpAdvertised(d, computeRoutes(d, undefined, true)).includes('192.168.1.0/24') && saved(d) },
    ],
    solution: ['enable', 'show ip bgp summary', 'show ip bgp neighbors 203.0.113.2', 'configure terminal', 'router bgp 65001', 'no neighbor 203.0.113.2', 'neighbor 203.0.113.2 remote-as 65002', 'no network 192.168.1.0 mask 255.255.255.128', 'network 192.168.1.0 mask 255.255.255.0', 'end', 'show ip bgp summary', 'show ip bgp neighbors 203.0.113.2 advertised-routes', 'write memory'],
    lessonId: 'm3-bgp',
  },
];

export const LABS: Lab[] = [...LABS_CORE, ...LABS_IPV6, ...LABS_CCNP, ...LABS_MORE];

export const LAB_BY_ID: Record<string, Lab> = Object.fromEntries(LABS.map((l) => [l.id, l]));
