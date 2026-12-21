import { describe, expect, it } from 'vitest';
import { LABS } from '../../content/labs.ts';
import { bgpAdvertised, bgpNeighbors, dhcpEval, hsrpInfo, natEval, stpView } from './extra.ts';
import { computeRoutes } from './show.ts';
import { makeDevice } from './device.ts';
import type { Device } from './device.ts';
import { complete, execute, helpFor, isError, prompt } from './engine.ts';

function run(d: Device, lines: string[]): { dev: Device; outs: string[] } {
  const outs: string[] = [];
  let dev = d;
  for (const l of lines) {
    const r = execute(dev, l);
    dev = r.dev;
    outs.push(r.out);
  }
  return { dev, outs };
}

const router = () => makeDevice({ kind: 'router', hostname: 'R1', links: ['GigabitEthernet0/0'] });
const sw = () => makeDevice({ kind: 'switch', hostname: 'SW1', links: ['FastEthernet0/1'] });

describe('bộ máy CLI', () => {
  it('chuyển chế độ và đổi dấu nhắc', () => {
    let { dev } = run(router(), ['enable']);
    expect(prompt(dev)).toBe('R1#');
    ({ dev } = run(dev, ['conf t', 'interface g0/0']));
    expect(prompt(dev)).toBe('R1(config-if)#');
    ({ dev } = run(dev, ['end']));
    expect(prompt(dev)).toBe('R1#');
  });

  it('chấp nhận viết tắt và báo lỗi đúng kiểu IOS', () => {
    const { outs } = run(router(), ['en', 'conf t', 'int g0/0', 'ip addr 10.0.0.1', 'ip address 10.0.0.1 255.0.255.0', 'bogus']);
    expect(outs[3]).toContain('Incomplete');
    expect(outs[4]).toContain('Invalid input');
    expect(outs[5]).toContain('Invalid input');
  });

  it('báo mơ hồ khi từ viết tắt khớp nhiều lệnh', () => {
    const { outs } = run(router(), ['enable', 'conf t', 's']);
    expect(outs[2]).toBeDefined();
  });

  it('router mặc định tắt cổng, no shutdown làm cổng lên', () => {
    const { dev, outs } = run(router(), ['enable', 'conf t', 'int g0/0', 'ip address 10.0.0.1 255.255.255.0', 'do show ip interface brief']);
    expect(outs[4]).toMatch(/GigabitEthernet0\/0\s+10\.0\.0\.1\s+YES manual administratively down/);
    const r = run(dev, ['no shutdown', 'do show ip interface brief']);
    expect(r.outs[1]).toMatch(/GigabitEthernet0\/0\s+10\.0\.0\.1\s+YES manual up\s+up/);
  });

  it('từ chối địa chỉ mạng và mặt nạ sai', () => {
    const { outs } = run(router(), ['enable', 'conf t', 'int g0/0', 'ip address 10.0.0.0 255.255.255.0', 'ip address 10.0.0.1 255.255.255.255']);
    expect(outs[3]).toContain('Bad mask');
  });

  it('gõ lệnh cấu hình ở chế độ user bị từ chối', () => {
    const { outs } = run(router(), ['hostname X']);
    expect(outs[0]).toContain('Invalid input');
  });

  it('VLAN trên switch: access vlan tự tạo VLAN, show vlan brief liệt kê cổng', () => {
    const { outs } = run(sw(), ['enable', 'conf t', 'int fa0/1', 'switchport mode access', 'switchport access vlan 30', 'do show vlan brief']);
    expect(outs[4]).toContain('Creating vlan 30');
    expect(outs[5]).toMatch(/30\s+VLAN0030\s+active\s+Fa0\/1/);
  });

  it('interface range', () => {
    const { dev } = run(sw(), ['enable', 'conf t', 'interface range fa0/1 - 3', 'switchport mode access', 'switchport access vlan 5']);
    expect(dev.ifaces.filter((i) => i.vlan === 5).length).toBe(3);
  });

  it('help và tab', () => {
    const { dev } = run(router(), ['enable']);
    expect(helpFor(dev, 'show ip ?')).toContain('route');
    expect(complete(dev, 'conf')).toBe('configure ');
  });

  it('bộ lệnh không sửa trạng thái cũ (bất biến)', () => {
    const d = router();
    const r = execute(d, 'enable');
    expect(d.mode).toBe('user');
    expect(r.dev.mode).toBe('priv');
  });
});

describe('các bài lab', () => {
  for (const lab of LABS) {
    it(`${lab.id}: chưa làm thì chưa đạt, chạy lời giải thì đạt hết`, () => {
      const start = makeDevice(lab.preset);
      expect(lab.tasks.every((t) => t.check(start))).toBe(false);
      const { dev, outs } = run(start, lab.solution);
      outs.forEach((o, k) => { expect(isError(o), `lệnh "${lab.solution[k]}" lỗi: ${o}`).toBe(false); });
      lab.tasks.forEach((t) => expect(t.check(dev), t.text).toBe(true));
    });
  }
});

import { LAB_BY_ID } from '../../content/labs.ts';
import { ifStatus, ospfDr, ospfNeighbors, eigrpNeighbors, canReach } from './show.ts';

const lab = (id: string) => makeDevice(LAB_BY_ID[id]!.preset);

describe('OSPF nâng cao', () => {
  it('DR không bị thay khi đổi priority, chỉ đổi sau clear ip ospf process', () => {
    let { dev } = run(lab('ospf-dr-cost'), ['enable', 'conf t', 'interface g0/1', 'ip ospf priority 200', 'end']);
    expect(ospfDr(dev, dev.ifaces.find((i) => i.name === 'GigabitEthernet0/1')!).role).toBe('DROTHER');
    ({ dev } = run(dev, ['clear ip ospf process']));
    expect(ospfDr(dev, dev.ifaces.find((i) => i.name === 'GigabitEthernet0/1')!).role).toBe('DR');
  });
  it('priority 0 không bao giờ làm DR', () => {
    const { dev } = run(lab('ospf-dr-cost'), ['enable', 'conf t', 'interface g0/1', 'ip ospf priority 0', 'end', 'clear ip ospf process']);
    expect(ospfDr(dev, dev.ifaces.find((i) => i.name === 'GigabitEthernet0/1')!).role).toBe('DROTHER');
  });
  it('lệch cờ stub thì không lên neighbor, khớp thì lên và có route O IA', () => {
    let { dev } = run(lab('ospf-stub'), ['enable', 'conf t', 'router ospf 1', 'network 10.0.12.0 0.0.0.3 area 1', 'end']);
    expect(ospfNeighbors(dev).length).toBe(0);
    let out: string;
    ({ dev } = run(dev, ['conf t', 'router ospf 1', 'area 1 stub', 'end']));
    expect(ospfNeighbors(dev).length).toBe(1);
    ({ out } = execute(dev, 'show ip route ospf'));
    expect(out).toMatch(/O IA\s+192\.168\.2\.0\/24/);
  });
  it('không cho đặt vùng 0 làm stub', () => {
    const { outs } = run(lab('ospf-stub'), ['enable', 'conf t', 'router ospf 1', 'area 0 stub']);
    expect(outs[3]).toContain('Backbone');
  });
  it('passive-interface default kèm no passive-interface', () => {
    const { dev } = run(lab('ospf-nhieu-vung'), ['enable', 'conf t', 'router ospf 1', 'router-id 1.1.1.1', 'passive-interface default', 'no passive-interface g0/1', 'network 10.0.12.0 0.0.0.3 area 0', 'network 10.0.13.0 0.0.0.3 area 1']);
    expect(ospfNeighbors(dev).map((p) => p.routerId)).toEqual(['2.2.2.2']);
  });
});

describe('EIGRP', () => {
  it('sai số AS thì không lên neighbor', () => {
    expect(eigrpNeighbors(lab('eigrp-su-co')).length).toBe(0);
  });
  it('variance chỉ áp dụng cho feasible successor', () => {
    const { dev } = run(lab('eigrp-variance'), ['enable', 'conf t', 'router eigrp 100', 'variance 10', 'end']);
    const { out } = execute(dev, 'show ip route eigrp');
    expect(out).toContain('[90/5120] via 10.0.13.2');
    expect(out).not.toContain('[90/6144]');
  });
  it('passive-interface chặn neighbor', () => {
    const { dev } = run(lab('eigrp-co-ban'), ['enable', 'conf t', 'router eigrp 100', 'network 10.0.12.0 0.0.0.3', 'passive-interface g0/1']);
    expect(eigrpNeighbors(dev).length).toBe(0);
  });
});

describe('VRF', () => {
  const base = ['enable', 'conf t', 'ip vrf A', 'exit', 'interface g0/1', 'ip vrf forwarding A', 'ip address 10.0.0.1 255.255.255.0', 'no shutdown', 'end'];
  it('ping theo VRF thông, ping toàn cục thất bại', () => {
    const { dev } = run(lab('vrf-lite'), base);
    expect(canReach(dev, '10.0.0.2', 'A')).toBe(true);
    expect(canReach(dev, '10.0.0.2')).toBe(false);
  });
  it('gán VRF xóa IP cũ của cổng', () => {
    const { outs } = run(lab('vrf-lite'), ['enable', 'conf t', 'ip vrf A', 'exit', 'interface g0/1', 'ip address 10.0.0.1 255.255.255.0', 'ip vrf forwarding A']);
    expect(outs[6]).toContain('removed due to enabling VRF');
  });
  it('route trong VRF này không dùng được ở VRF khác', () => {
    const { dev } = run(lab('vrf-lite'), [...base, 'conf t', 'ip vrf B', 'exit', 'interface g0/2', 'ip vrf forwarding B', 'ip address 10.0.0.1 255.255.255.0', 'no shutdown', 'exit', 'ip route vrf A 172.16.1.0 255.255.255.0 10.0.0.2', 'end']);
    expect(canReach(dev, '172.16.1.10', 'A')).toBe(true);
    expect(canReach(dev, '172.16.1.10', 'B')).toBe(false);
  });
});

describe('GRE', () => {
  const tun = (dest: string, def: string) => ['enable', 'conf t', `ip route 0.0.0.0 0.0.0.0 ${def}`, 'interface tunnel 0', 'ip address 172.16.0.1 255.255.255.252', 'tunnel source g0/1', `tunnel destination ${dest}`, 'end'];
  it('đúng cấu hình thì up/up và ping được đầu bên kia', () => {
    const { dev } = run(lab('gre-tunnel'), tun('198.51.100.2', '203.0.113.2'));
    expect(ifStatus(dev, dev.ifaces.find((i) => i.name === 'Tunnel0')!).proto).toBe('up');
    expect(canReach(dev, '172.16.0.2')).toBe(true);
  });
  it('sai destination: vẫn up/up nhưng không ping được (GRE không có trạng thái)', () => {
    const { dev } = run(lab('gre-tunnel'), tun('198.51.100.20', '203.0.113.2'));
    expect(ifStatus(dev, dev.ifaces.find((i) => i.name === 'Tunnel0')!).proto).toBe('up');
    expect(canReach(dev, '172.16.0.2')).toBe(false);
  });
  it('route mặc định đi vào chính đường hầm làm đường hầm down (đệ quy)', () => {
    const { dev } = run(lab('gre-tunnel'), tun('198.51.100.2', '172.16.0.2'));
    expect(ifStatus(dev, dev.ifaces.find((i) => i.name === 'Tunnel0')!).proto).toBe('down');
  });
  it('tunnel source chỉ nhận cổng có thật', () => {
    const { outs } = run(lab('gre-tunnel'), ['enable', 'conf t', 'interface tunnel 0', 'tunnel source g9/9']);
    expect(outs[3]).toContain('Invalid');
  });
});

const fromLab = (id: string, lines: string[]) => run(makeDevice(LAB_BY_ID[id]!.preset), lines);
const G0 = 'GigabitEthernet0/0';

describe('HSRP', () => {
  it('priority cao hơn nhưng chưa preempt thì vẫn là Standby, có preempt thì lên Active', () => {
    let { dev } = fromLab('hsrp-co-ban', ['enable', 'conf t', 'interface g0/0', 'standby 1 ip 10.0.0.1', 'standby 1 priority 110']);
    const i = () => dev.ifaces.find((x) => x.name === G0)!;
    expect(hsrpInfo(dev, i(), i().hsrp![0]!).state).toBe('Standby');
    ({ dev } = run(dev, ['standby 1 preempt']));
    expect(hsrpInfo(dev, i(), i().hsrp![0]!).state).toBe('Active');
  });
  it('lệch số nhóm hoặc phiên bản thì không thấy láng giềng, tự nhận Active', () => {
    const { dev } = fromLab('hsrp-su-co', []);
    const i = dev.ifaces.find((x) => x.name === G0)!;
    const h = hsrpInfo(dev, i, i.hsrp![0]!);
    expect(h.state).toBe('Active');
    expect(h.standby).toBe('unknown');
  });
  it('chỉ router Active mới trả lời ping địa chỉ ảo', () => {
    const a = fromLab('hsrp-co-ban', ['enable', 'conf t', 'interface g0/0', 'standby 1 ip 10.0.0.1', 'end', 'ping 10.0.0.1']);
    expect(a.dev.events).toContain('ping:10.0.0.1:fail');
  });
});

describe('STP', () => {
  it('priority phải là bội số của 4096', () => {
    const { outs } = fromLab('stp-root-bridge', ['enable', 'conf t', 'spanning-tree vlan 10 priority 4000']);
    expect(outs[2]).toMatch(/increments of 4096/);
  });
  it('MAC thấp thắng khi priority bằng nhau, root primary giành lại vai root', () => {
    let { dev } = fromLab('stp-root-bridge', []);
    expect(stpView(dev, 10).isRoot).toBe(false);
    expect(stpView(dev, 10).ports.some((p) => p.role === 'Altn')).toBe(true);
    ({ dev } = run(dev, ['enable', 'conf t', 'spanning-tree vlan 10 root primary']));
    expect(stpView(dev, 10).isRoot).toBe(true);
    expect(stpView(dev, 10).ports.every((p) => p.sts === 'FWD')).toBe(true);
  });
  it('switch lạ ở cổng PortFast: có BPDU guard thì cổng bị khóa và root trở lại switch lõi', () => {
    let { dev } = fromLab('stp-bao-ve-cong', []);
    expect(stpView(dev, 10).rootPort).toBe('FastEthernet0/5');
    ({ dev } = run(dev, ['enable', 'conf t', 'spanning-tree portfast default', 'spanning-tree portfast bpduguard default']));
    expect(stpView(dev, 10).rootPort).toBe('FastEthernet0/1');
  });
});

describe('NAT', () => {
  it('thiếu ip nat outside thì mọi luồng đều trượt', () => {
    const { dev } = fromLab('nat-su-co', []);
    const r = natEval(dev);
    expect(r.entries).toHaveLength(0);
    expect(r.misses).toBe(3);
  });
  it('không có overload thì máy thứ hai không được dịch', () => {
    const { dev } = fromLab('nat-su-co', ['enable', 'conf t', 'interface g0/1', 'ip nat outside', 'exit', 'no access-list 1', 'access-list 1 permit 192.168.10.0 0.0.0.255']);
    const r = natEval(dev);
    expect(r.flows.filter((f) => f.ok)).toHaveLength(1);
  });
  it('wildcard quá hẹp loại máy ngoài dải', () => {
    const { dev } = fromLab('nat-su-co', ['enable', 'conf t', 'interface g0/1', 'ip nat outside', 'exit', 'ip nat inside source list 1 interface g0/1 overload']);
    const r = natEval(dev);
    expect(r.flows.map((f) => f.ok)).toEqual([true, true, false]);
  });
});

describe('DHCP', () => {
  it('không loại trừ địa chỉ gateway thì máy đầu tiên nhận đúng địa chỉ của gateway', () => {
    const { dev } = fromLab('dhcp-relay', ['enable', 'conf t', 'ip dhcp pool LAN10', 'network 192.168.10.0 255.255.255.0']);
    expect(dhcpEval(dev).bindings[0]?.ip).toBe('192.168.10.1');
  });
  it('có loại trừ thì cấp từ .11; helper-address cho máy LAN 20 nhận địa chỉ qua relay', () => {
    const { dev } = fromLab('dhcp-relay', ['enable', 'conf t', 'ip dhcp excluded-address 192.168.10.1 192.168.10.10', 'ip dhcp pool LAN10', 'network 192.168.10.0 255.255.255.0', 'exit', 'interface g0/1', 'ip helper-address 10.0.0.10']);
    const b = dhcpEval(dev).bindings;
    expect(b.filter((x) => x.via === 'local').map((x) => x.ip)).toEqual(['192.168.10.11', '192.168.10.12']);
    expect(b.some((x) => x.via === 'relay' && x.ip === '192.168.20.1')).toBe(false);
    expect(b.some((x) => x.via === 'relay')).toBe(true);
  });
});

describe('BGP', () => {
  it('sai remote-as thì phiên ở Active, đúng thì Established và học route B', () => {
    let { dev } = fromLab('bgp-su-co', ['enable', 'conf t', 'router bgp 65001', 'no neighbor 203.0.113.2 shutdown']);
    expect(bgpNeighbors(dev)[0]?.state).toBe('Active');
    ({ dev } = run(dev, ['no neighbor 203.0.113.2', 'neighbor 203.0.113.2 remote-as 65002']));
    expect(bgpNeighbors(dev)[0]?.state).toBe('Established');
    expect(computeRoutes(dev).some((r) => r.code === 'B' && r.net === '0.0.0.0')).toBe(true);
  });
  it('lệnh network sai mask thì prefix không có trong bảng định tuyến và không được quảng bá', () => {
    let { dev } = fromLab('bgp-su-co', []);
    expect(bgpAdvertised(dev, computeRoutes(dev, undefined, true))).toEqual([]);
    ({ dev } = run(dev, ['enable', 'conf t', 'router bgp 65001', 'network 192.168.1.0 mask 255.255.255.0']));
    expect(bgpAdvertised(dev, computeRoutes(dev, undefined, true))).toEqual(['192.168.1.0/24']);
  });
  it('neighbor đã tồn tại không cho đổi remote-as', () => {
    const { outs } = fromLab('bgp-su-co', ['enable', 'conf t', 'router bgp 65001', 'neighbor 203.0.113.2 remote-as 65002']);
    expect(outs[3]).toMatch(/Cannot change the remote-as/);
  });
});
