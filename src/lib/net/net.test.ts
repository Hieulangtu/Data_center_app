import { describe, expect, it } from 'vitest';
import { LESSONS } from '../../content/lessons/index.ts';
import { NET_MISSIONS, SAMPLES, applyFix, missionSolved } from '../../content/net-missions.ts';
import type { Fix } from '../../content/net-missions.ts';
import { isError, prompt } from '../cli/engine.ts';
import { stpView } from '../cli/extra.ts';
import { ospfNeighbors } from '../cli/show.ts';
import { runOn } from './exec.ts';
import { addNode, connect, emptyNet, hostErrors, moveNode, nodeOf, removeNode, strip, unplug } from './model.ts';
import type { NetState } from './model.ts';
import { build, lamp, noLearn } from './sim.ts';
import { ping } from './trace.ts';

const G0 = 'GigabitEthernet0/0', G1 = 'GigabitEthernet0/1', G2 = 'GigabitEthernet0/2';
const sample = (id: string) => SAMPLES.find((s) => s.id === id)!.make();
const mission = (id: string) => NET_MISSIONS.find((m) => m.id === id)!;
const fix = (s: NetState, ...f: Fix[]) => f.reduce((q, x) => applyFix(q, x).state, s);
const solved = (id: string) => fix(mission(id).start(), ...mission(id).fix);
const p = (s: NetState, a: string, ip: string) => ping(build(s), a, ip, noLearn());
/** Gõ nhiều lệnh liên tiếp, giữ bảng ARP và MAC như khi dùng thật */
function term(s: NetState, id: string, lines: string[], learn = noLearn()) {
  const outs: string[] = [];
  for (const l of lines) { const r = runOn(s, id, l, learn); s = r.state; learn = r.learn; outs.push(r.out); }
  return { s, learn, outs, last: outs[outs.length - 1]! };
}
const stp = (s: NetState, v = 1) => { const n = build(s); return Object.fromEntries([...n.nodes.values()].filter((x) => x.kind === 'switch').map((x) => [x.id, stpView(x.dev!, v)])); };
const blocked = (s: NetState, v = 1) => Object.entries(stp(s, v)).flatMap(([id, w]) => w.ports.filter((q) => q.sts !== 'FWD').map((q) => `${id}:${q.name}:${q.sts}`));

describe('bài trên bàn nối mạng', () => {
  for (const m of NET_MISSIONS) {
    it(`${m.id}: lúc đầu chưa đạt, lời giải chạy không lỗi và đạt hết`, () => {
      let s = m.start();
      const n0 = build(s);
      expect(m.goals.every((g) => g.check(n0, s))).toBe(false);
      for (const f of m.fix) { const r = applyFix(s, f); r.outs.forEach((o, k) => expect(isError(o), `${m.id} dòng ${k}: ${o}`).toBe(false)); s = r.state; }
      const n = build(s);
      for (const g of m.goals) expect(g.check(n, s), g.text).toBe(true);
      expect(missionSolved(s, m)).toBe(true);
    });
    it(`${m.id}: bài học liên kết có thật, xóa thiết bị không làm hỏng trang`, () => {
      for (const l of m.lessons) expect(LESSONS.some((x) => x.id === l.id), l.id).toBe(true);
      let s = m.start();
      for (const x of s.nodes) { s = removeNode(s, x.id); const n = build(s); for (const g of m.goals) expect(g.check(n, s)).toBe(false); }
    });
  }
  it('bài sự cố: mỗi mục tiêu đầu tiên đều hỏng từ đầu', () => {
    for (const m of NET_MISSIONS.filter((q) => q.level === 'Sự cố')) { const s = m.start(); expect(m.goals[0]!.check(build(s), s), m.id).toBe(false); }
  });
  it('bản lưu gọn và không chứa trạng thái tính được', () => {
    const s = solved('tam-giac-ospf');
    expect(JSON.stringify(s).length).toBeLessThan(60_000);
    for (const x of s.nodes) if (x.dev) { expect(x.dev.world.net).toBeUndefined(); expect(x.dev.world.ospfPeers).toEqual([]); }
    expect(strip(s.nodes[0]!.dev!)).toEqual(s.nodes[0]!.dev);
  });
});

describe('lớp 2', () => {
  it('VLAN khác nhau không thấy nhau, trunk thiếu VLAN được chỉ đúng chỗ', () => {
    const s = sample('campus');
    expect(p(s, 'pc2', '192.168.20.50').ok).toBe(true);
    const cut = fix(s, { dev: 'sw2', lines: ['interface g0/2', 'switchport trunk allowed vlan 10'] });
    const r = p(cut, 'pc2', '192.168.20.50');
    expect(r.fail).toMatchObject({ node: 'sw2', code: 'not-allowed' });
    expect(r.steps[r.steps.length - 1]!.cable).toBeTruthy();
    const gone = fix(s, { dev: 'sw2', lines: ['no vlan 20'] });
    expect(p(gone, 'pc2', '192.168.20.50').fail).toMatchObject({ node: 'sw2', code: 'vlan-missing' });
  });
  it('DTP: dynamic với dynamic ở lại access, dynamic với trunk thành trunk', () => {
    const base = mission('hai-vlan').start();
    const vl = (d: string) => ({ dev: d, lines: ['vlan 10', 'vlan 20', 'interface fa0/1', 'switchport mode access', 'switchport access vlan 10'] });
    const a = fix(base, vl('sw1'), vl('sw2'));
    expect(p(a, 'pc1', '192.168.10.13').ok).toBe(false);
    const b = fix(a, { dev: 'sw1', lines: ['interface g0/1', 'switchport mode trunk'] });
    expect(p(b, 'pc1', '192.168.10.13').ok).toBe(true);
    expect(term(b, 'sw2', ['enable', 'show interfaces trunk']).last).toMatch(/Gi0\/1 +auto +n-802\.1q +trunking/);
  });
  it('lệch native VLAN và trunk nối access đều bị STP khóa (BKN)', () => {
    const s = solved('hai-vlan');
    const nat = fix(s, { dev: 'sw1', lines: ['interface g0/1', 'switchport trunk native vlan 10'] });
    expect(blocked(nat, 10)).toEqual([`sw1:${G1}:BKN*`, `sw2:${G1}:BKN*`]);
    expect(p(nat, 'pc1', '192.168.10.13').fail?.code).toBe('inconsistent');
    expect(p(nat, 'pc2', '192.168.10.14').ok).toBe(true);
    const typ = fix(s, { dev: 'sw1', lines: ['interface g0/1', 'switchport mode access', 'switchport access vlan 10'] });
    expect(blocked(typ, 10)).toEqual([`sw1:${G1}:BKN*`]);
  });
  it('STP: vòng ba switch chặn đúng một cổng, đổi root thì cổng chặn đổi, đứt dây thì mở ra', () => {
    const s = sample('ring');
    expect(stp(s).sw1!.isRoot).toBe(true);
    expect(blocked(s)).toEqual([`sw3:${G2}:BLK`]);
    expect(stp(s).sw3!.rootPort).toBe(G1);
    const r3 = fix(s, { dev: 'sw3', lines: ['spanning-tree vlan 1 root primary'] });
    expect(stp(r3).sw3!.isRoot).toBe(true);
    expect(blocked(r3)).toEqual([`sw2:${G1}:BLK`]);
    const cut = unplug(s, s.cables.find((c) => c.a === 'sw1' && c.b === 'sw3')!.id);
    expect(blocked(cut)).toEqual([]);
    expect(p(cut, 'pc1', '192.168.1.20').ok).toBe(true);
    expect(lamp(build(s), 'sw3', G2).on).toBe('block');
  });
  it('hai dây song song: chặn cổng nối với cổng có số lớn hơn của root', () => {
    let s = addNode(addNode(emptyNet(), 'switch', 100, 100, 'SW1', 'a'), 'switch', 300, 100, 'SW2', 'b');
    s = connect(connect(s, 'a', G1, 'b', G2), 'a', G2, 'b', G1);
    expect(blocked(s)).toEqual([`b:${G1}:BLK`]);
  });
  it('BPDU guard tắt cổng, đầu kia mất đèn, bỏ guard thì lên lại', () => {
    const s = fix(sample('ring'), { dev: 'sw2', lines: ['interface g0/2', 'spanning-tree portfast', 'spanning-tree bpduguard enable'] });
    expect(lamp(build(s), 'sw2', G2).text).toContain('err-disabled');
    expect(lamp(build(s), 'sw3', G2).on).toBe('down');
    expect(term(s, 'sw2', ['enable', 'show interfaces status']).last).toMatch(/Gi0\/2 .*err-disabled/);
    expect(lamp(build(fix(s, { dev: 'sw2', lines: ['interface g0/2', 'spanning-tree bpduguard disable'] })), 'sw3', G2).on).toBe('block');
  });
});

describe('lớp 3', () => {
  it('giải thích đúng từng lỗi của máy', () => {
    const s = sample('campus');
    const pc = (ip: string, gw: string, mask?: string) => p(fix(s, { host: 'pc1', ip, gw, mask }), 'pc1', '192.168.20.50').fail?.code;
    expect(pc('', '')).toBe('no-ip');
    expect(pc('192.168.10.11', '')).toBe('no-gw');
    expect(pc('192.168.10.11', '192.168.99.1')).toBe('gw-outside');
    expect(pc('192.168.10.11', '192.168.10.254')).toBe('no-owner');
    expect(p(s, 'pc1', '192.168.10.99').fail?.code).toBe('no-owner');
  });
  it('proxy ARP: mặt nạ quá rộng vẫn ping được nhờ router trả lời thay', () => {
    const r = p(fix(sample('campus'), { host: 'pc1', ip: '192.168.10.11', mask: '255.255.0.0' }), 'pc1', '192.168.20.50');
    expect(r.ok).toBe(true);
    expect(r.steps[0]!.arp).toContain('proxy ARP');
  });
  it('MAC đổi qua mỗi router, IP giữ nguyên, TTL giảm 1, thẻ VLAN đổi', () => {
    const r = p(sample('campus'), 'pc1', '192.168.20.50');
    expect(r.ok).toBe(true);
    const go = r.steps.filter((x) => x.leg === 'go');
    expect(go.map((x) => x.node)).toEqual(['pc1', 'sw1', 'r1', 'sw1', 'sw2', 'srv1']);
    expect(new Set(go.map((x) => x.src + x.dst)).size).toBe(1);
    expect(go[1]!.dmac).not.toBe(go[3]!.dmac);
    expect(go.map((x) => x.ttl)).toEqual([128, 128, 127, 127, 127, 127]);
    expect(go.map((x) => x.vlan)).toEqual([null, 10, 20, 20, null, null]);
    expect(r.steps.every((x, k) => k === 0 || x.leg !== r.steps[k - 1]!.leg || !!x.cable)).toBe(true);
  });
  it('sai encapsulation trên giao diện con được chỉ ra ở router', () => {
    const s = fix(sample('campus'), { dev: 'r1', lines: ['interface g0/0.10', 'encapsulation dot1q 11'] });
    expect(p(s, 'pc1', '192.168.20.50').fail).toMatchObject({ node: 'r1', code: 'router-tag' });
  });
  it('giao diện con: cần encapsulation trước ip, VLAN không trùng, gõ lại running-config được', () => {
    const one = term(addNode(emptyNet(), 'router', 200, 200, 'R1', 'r'), 'r', ['enable', 'conf t', 'interface g0/0.10', 'ip address 10.0.0.1 255.255.255.0', 'encapsulation dot1Q 10', 'ip address 10.0.0.1 255.255.255.0', 'interface g0/0.20', 'encapsulation dot1q 10', 'encapsulation dot1q 20 native', 'do show running-config', 'no interface g0/0.20', 'no interface g0/0']);
    expect(one.outs[3]).toContain('only allowed if');
    expect(one.outs[5]).toBe('');
    expect(one.outs[7]).toContain('not permitted');
    expect(one.outs[9]).toMatch(/interface GigabitEthernet0\/0\.10\n encapsulation dot1Q 10\n ip address/);
    expect(one.outs[9]).toContain('encapsulation dot1Q 20 native');
    expect(nodeOf(one.s, 'r')!.dev!.ifaces.map((i) => i.name)).toEqual([G0, `${G0}.10`, G1, G2]);
    expect(one.outs[11]).toContain('not permitted');
  });
  it('thiếu đường về: gói tới nơi, hỏng ở chiều về, ping từ router vẫn được', () => {
    const s = mission('mot-chieu').start();
    const r = p(s, 'pc1', '192.168.2.10');
    expect(r).toMatchObject({ ok: false, phase: 'back', fail: { node: 'r2', code: 'no-route' } });
    expect(p(s, 'r1', '192.168.2.10').ok).toBe(true);
    expect(term(s, 'r1', ['enable', 'ping 192.168.2.10 source g0/0']).last).toContain('Success rate is 0 percent');
  });
  it('vòng lặp: Windows báo TTL expired, tracert thấy hai địa chỉ lặp', () => {
    const s = mission('vong-lap').start();
    expect(term(s, 'pc1', ['ping 192.168.50.10']).last).toContain('TTL expired in transit');
    const tr = term(s, 'pc1', ['tracert 192.168.50.10']).last;
    expect(tr).toMatch(/192\.168\.1\.1\n.*10\.0\.12\.2\n.*10\.0\.12\.1\n.*10\.0\.12\.2/);
  });
  it('đường dự phòng AD cao chỉ dùng khi đường chính mất', () => {
    const s = fix(solved('tam-giac-ospf'), { dev: 'r1', lines: ['ip route 192.168.2.0 255.255.255.0 10.0.13.2 200'] });
    const route = (q: NetState) => term(q, 'r1', ['enable', 'show ip route']).last.split('\n').filter((l) => l.includes('192.168.2.0'));
    expect(route(s)).toEqual(['O  192.168.2.0/24 [110/2] via 10.0.12.2, GigabitEthernet0/1']);
  });
});

describe('OSPF', () => {
  const s = solved('tam-giac-ospf');
  const nb = (q: NetState, id: string) => ospfNeighbors(build(q).nodes.get(id)!.dev!).map((x) => `${x.routerId}${x.stuck ? '!' : ''}`);
  it('hai đường bằng nhau vào bảng, đứt dây thì đi vòng', () => {
    const r = term(s, 'r1', ['enable', 'show ip route ospf']).last;
    expect(r).toMatch(/10\.0\.23\.0\/30 \[110\/2\] via 10\.0\.1[23]\.2.*\n +\[110\/2\] via 10\.0\.1[23]\.2/);
    const cut = unplug(s, s.cables.find((c) => c.a === 'r1' && c.b === 'r2')!.id);
    const go = p(cut, 'pc1', '192.168.2.10');
    expect(go.ok).toBe(true);
    expect(go.go.hops.map((h) => h.node)).toEqual(['r1', 'r3', 'r2', 'pc2']);
  });
  it('mỗi điều kiện láng giềng lệch đều làm mất phiên ở cả hai đầu', () => {
    const bad: string[][] = [['interface g0/1', 'ip ospf hello-interval 5'], ['interface g0/1', 'ip ospf dead-interval 50'], ['interface g0/1', 'ip address 10.0.12.1 255.255.255.0'], ['router ospf 1', 'router-id 2.2.2.2'], ['router ospf 1', 'passive-interface g0/1'], ['router ospf 1', 'no network 10.0.0.0 0.0.255.255 area 0']];
    for (const lines of bad) { const q = fix(s, { dev: 'r1', lines }); expect(nb(q, 'r1'), lines.join()).not.toContain('2.2.2.2'); expect(nb(q, 'r2').includes('1.1.1.1'), lines.join()).toBe(false); }
  });
  it('lệch MTU kẹt EXSTART, lệch kiểu mạng thì FULL mà không có đường', () => {
    const mtu = fix(s, { dev: 'r1', lines: ['interface g0/1', 'ip mtu 1400'] });
    expect(nb(mtu, 'r1')).toContain('2.2.2.2!');
    expect(term(mtu, 'r2', ['enable', 'show ip ospf neighbor']).last).toMatch(/1\.1\.1\.1 .*EXSTART/);
    const two = fix(unplug(unplug(s, s.cables.find((c) => c.a === 'r1' && c.b === 'r3')!.id), s.cables.find((c) => c.a === 'r2' && c.b === 'r3')!.id), { dev: 'r1', lines: ['interface g0/1', 'ip ospf network point-to-point'] });
    expect(nb(two, 'r1')).toEqual(['2.2.2.2']);
    expect(p(two, 'r1', '192.168.2.10').fail?.code).toBe('no-route');
  });
  it('cost đổi đường đi', () => {
    const q = fix(s, { dev: 'r1', lines: ['interface g0/1', 'ip ospf cost 50'] });
    expect(p(q, 'pc1', '192.168.2.10').go.hops.map((h) => h.node)).toEqual(['r1', 'r3', 'r2', 'pc2']);
  });
  it('liên vùng qua ABR, vùng stub nhận đường mặc định, đường mặc định E2 đi khắp nơi', () => {
    // R3 (vùng 1) - R1 (ABR) - R2 (vùng 0, có đường mặc định ra ngoài)
    let q = unplug(s, s.cables.find((c) => c.a === 'r2' && c.b === 'r3')!.id);
    const a1 = { dev: 'r1', lines: ['router ospf 1', 'no network 10.0.0.0 0.0.255.255 area 0', 'network 10.0.12.0 0.0.0.3 area 0', 'network 10.0.13.0 0.0.0.3 area 1'] };
    const a3 = { dev: 'r3', lines: ['router ospf 1', 'no network 10.0.0.0 0.0.255.255 area 0', 'no network 192.168.3.0 0.0.0.255 area 0', 'network 10.0.13.0 0.0.0.3 area 1', 'network 192.168.3.0 0.0.0.255 area 1'] };
    q = fix(q, a1, a3, { dev: 'r2', lines: ['ip route 0.0.0.0 0.0.0.0 192.168.2.10', 'router ospf 1', 'default-information originate'] });
    const rt = (z: NetState, id: string) => term(z, id, ['enable', 'show ip route']).last;
    expect(rt(q, 'r3')).toContain('O IA192.168.2.0/24 [110/3] via 10.0.13.1'.replace('IA1', 'IA 1'));
    expect(rt(q, 'r2')).toContain('O IA 192.168.3.0/24 [110/3] via 10.0.12.1');
    expect(rt(q, 'r1')).toContain('O  192.168.3.0/24 [110/2] via 10.0.13.2');
    expect(rt(q, 'r3')).toContain('O*E2 0.0.0.0/0 [110/1] via 10.0.13.1');
    expect(p(q, 'pc3', '192.168.2.10').ok).toBe(true);
    const st = fix(q, { dev: 'r1', lines: ['router ospf 1', 'area 1 stub'] }, { dev: 'r3', lines: ['router ospf 1', 'area 1 stub'] });
    expect(rt(st, 'r3')).toContain('O*IA 0.0.0.0/0 [110/2] via 10.0.13.1');
    expect(rt(st, 'r3')).not.toContain('E2 0.0.0.0');
    const half = fix(q, { dev: 'r3', lines: ['router ospf 1', 'area 1 stub'] });
    expect(nb(half, 'r3')).toEqual([]);
  });
  it('loopback được quảng bá thành /32; ba router chung một switch bầu một DR', () => {
    let q = emptyNet();
    q = addNode(q, 'switch', 400, 300, 'SW1', 'sw');
    for (let k = 1; k <= 4; k++) {
      q = addNode(q, 'router', 100 * k, 100, `R${k}`, `r${k}`);
      q = connect(q, `r${k}`, G0, 'sw', `FastEthernet0/${k}`);
      q = fix(q, { dev: `r${k}`, lines: ['interface g0/0', `ip address 10.0.0.${k} 255.255.255.0`, 'no shutdown', 'interface loopback 0', `ip address 9.9.9.${k} 255.255.255.0`, 'router ospf 1', 'network 0.0.0.0 255.255.255.255 area 0'] });
    }
    const t1 = term(q, 'r1', ['enable', 'show ip ospf neighbor', 'show ip route ospf', 'ping 9.9.9.4', 'show ip ospf database']);
    expect(t1.outs[1]).toMatch(/9\.9\.9\.4 +1 +FULL\/DR/);
    expect(t1.outs[1]).toMatch(/9\.9\.9\.3 +1 +FULL\/BDR/);
    expect(t1.outs[1]).toMatch(/9\.9\.9\.2 +1 +2WAY\/DROTHER/);
    expect(t1.outs[2]).toContain('O  9.9.9.2/32 [110/2] via 10.0.0.2');
    expect(t1.outs[3]).toContain('Success');
    expect(t1.outs[4]).toMatch(/Net Link States[\s\S]*10\.0\.0\.4 +9\.9\.9\.4/);
  });
});

describe('cửa sổ lệnh', () => {
  it('gói đầu rớt vì ARP, lần sau đủ năm; bảng ARP, MAC, CDP có dữ liệu', () => {
    const s = solved('hai-chi-nhanh');
    const r = term(s, 'r1', ['enable', 'ping 192.168.2.10', 'ping 192.168.2.10', 'show ip arp', 'show cdp neighbors', 'traceroute 192.168.2.10']);
    expect(r.outs[1]).toContain('..!!!');
    expect(r.outs[2]).toContain('!!!!!');
    expect(r.outs[3]).toMatch(/10\.0\.0\.2 +0 +0019\.55/);
    expect(r.outs[4]).toMatch(/SW1 +Gig 0\/0 .*Gig 0\/1/);
    expect(r.outs[4]).toMatch(/R2 +Gig 0\/1/);
    expect(r.outs[5]).toMatch(/ 1 10\.0\.0\.2 .*\n +2 192\.168\.2\.10/);
    expect(term(s, 'sw2', ['enable', 'show mac address-table'], r.learn).last).toMatch(/1 +0019\.55.*Fa0\/1[\s\S]*criterion: 2/);
  });
  it('router báo unreachable khi không có đường và nơi gửi nghe được', () => {
    const s = solved('hai-chi-nhanh');
    expect(term(s, 'pc1', ['ping 203.0.113.9']).last).toContain('Reply from 192.168.1.1: Destination host unreachable.');
    expect(term(s, 'pc1', ['ping 192.168.1.77']).last).toContain('Reply from 192.168.1.10: Destination host unreachable.');
    expect(term(s, 'pc1', ['ping 192.168.2.77']).last).toContain('Request timed out.');
  });
  it('nói thẳng phần chưa tính, và lệnh bàn không có trong Lab mạng', () => {
    const s = solved('hai-chi-nhanh');
    expect(term(s, 'r1', ['enable', 'conf t', 'access-list 10 deny any']).last).toContain('chưa tính ACL');
    expect(term(s, 'r1', ['enable', 'ping fe80::1']).last).toContain('chỉ tính IPv4');
  });
  it('đổi chế độ dòng lệnh không tính là đổi cấu hình', () => {
    const s = sample('campus');
    expect(runOn(s, 'r1', 'enable', noLearn()).changed).toBe(false);
    const c = term(s, 'r1', ['enable', 'conf t', 'int g0/1']);
    expect(prompt(nodeOf(c.s, 'r1')!.dev!)).toBe('R1(config-if)#');
    expect(runOn(c.s, 'r1', 'no shutdown', noLearn()).changed).toBe(true);
    expect(runOn(c.s, 'r1', 'shutdown', noLearn()).changed).toBe(false);
  });
});

describe('mô hình bàn', () => {
  it('bàn đầy 24 thiết bị vẫn tính nhanh', () => {
    let s = emptyNet();
    for (let k = 1; k <= 12; k++) s = addNode(s, 'switch', 50 * k, 300, `SW${k}`, `s${k}`);
    for (let k = 1; k <= 12; k++) s = addNode(s, 'router', 50 * k, 100, `R${k}`, `r${k}`);
    for (let k = 1; k <= 12; k++) {
      s = connect(s, `s${k}`, G1, `s${(k % 12) + 1}`, G2);
      s = connect(s, `r${k}`, G0, `s${k}`, 'FastEthernet0/1');
      s = fix(s, { dev: `r${k}`, lines: ['interface g0/0', `ip address 10.0.0.${k} 255.255.255.0`, 'no shutdown', 'router ospf 1', 'network 0.0.0.0 255.255.255.255 area 0'] });
    }
    const t = performance.now();
    const n = build(s);
    expect(ping(n, 'r1', '10.0.0.7', noLearn()).ok).toBe(true);
    expect(performance.now() - t).toBeLessThan(1000);
    expect(blocked(s)).toHaveLength(1);
  });
  it('đặt tên không trùng, mỗi cổng một cáp, xóa thiết bị thì mất cáp', () => {
    let s = addNode(addNode(addNode(emptyNet(), 'pc', 0, 0), 'pc', 100, 100), 'switch', 300, 300);
    expect(s.nodes.map((x) => x.host?.name ?? x.dev!.hostname)).toEqual(['PC1', 'PC2', 'SW1']);
    const [a, b, w] = s.nodes.map((x) => x.id) as [string, string, string];
    s = connect(s, a, 'eth0', w, 'FastEthernet0/1');
    expect(connect(s, b, 'eth0', w, 'FastEthernet0/1')).toBe(s);
    expect(connect(s, w, 'FastEthernet0/2', w, 'FastEthernet0/3')).toBe(s);
    expect(moveNode(s, a, -500, 9999).nodes[0]).toMatchObject({ x: 50, y: 490 });
    expect(removeNode(s, w).cables).toEqual([]);
  });
  it('kiểm tra địa chỉ máy', () => {
    const e = (ip: string, mask = '255.255.255.0', gw = '') => Object.keys(hostErrors({ name: 'x', ip, mask, gw }));
    expect(e('10.0.0.5')).toEqual([]);
    expect(e('10.0.0.0')).toEqual(['ip']);
    expect(e('10.0.0.255')).toEqual(['ip']);
    expect(e('10.0.0.300')).toEqual(['ip']);
    expect(e('10.0.0.5', '255.0.255.0')).toEqual(['mask']);
    expect(e('10.0.0.5', '255.255.255.0', 'abc')).toEqual(['gw']);
  });
  it('trùng địa chỉ thì có cảnh báo', () => {
    const s = fix(solved('hai-may'), { host: 'pc2', ip: '192.168.1.10' });
    expect(p(s, 'sw1', '192.168.1.10').notes[0]).toContain('Trùng địa chỉ');
  });
});
