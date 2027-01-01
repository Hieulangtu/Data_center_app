import { describe, expect, it } from 'vitest';
import { LAB_BY_ID } from '../../content/labs.ts';
import { makeDevice } from './device.ts';
import type { Device } from './device.ts';
import { execute, isError, prompt } from './engine.ts';
import { compare6, eui64, isLinkLocal, network6, norm6, parsePrefix6, solicitedNode } from './ip6.ts';
import { ospf6Neighbors, routes6 } from './ipv6.ts';

const run = (d: Device, lines: string[]) => {
  const outs: string[] = [];
  for (const l of lines) { const r = execute(d, l); d = r.dev; outs.push(r.out); }
  return { dev: d, outs, last: outs[outs.length - 1]! };
};
const router = () => run(makeDevice({ kind: 'router', hostname: 'R1', links: ['GigabitEthernet0/0', 'GigabitEthernet0/1'] }), ['enable', 'conf t']).dev;
const lab = (id: string) => makeDevice(LAB_BY_ID[id]!.preset);

describe('địa chỉ IPv6', () => {
  it('rút gọn đúng một dải 0 dài nhất, dải đầu tiên nếu bằng nhau', () => {
    expect(norm6('2001:0db8:0000:0000:0000:0000:0000:0001')).toBe('2001:DB8::1');
    expect(norm6('2001:db8:0:0:1:0:0:1')).toBe('2001:DB8::1:0:0:1');
    expect(norm6('2001:0:0:1:0:0:0:1')).toBe('2001:0:0:1::1');
    expect(norm6('1:0:3:4:5:6:7:8')).toBe('1:0:3:4:5:6:7:8');
    expect(norm6('::')).toBe('::');
    expect(norm6('fe80::')).toBe('FE80::');
  });
  it('từ chối địa chỉ sai', () => {
    for (const s of ['2001::db8::1', '1:2:3:4:5:6:7', '12345::1', '1:2:3:4:5:6:7:8:9', '1:2:3:4:5:6:7::8', 'g::1', ':1', '10.0.0.1']) expect(norm6(s), s).toBe(s);
    expect(parsePrefix6('2001:db8::/129')).toBeNull();
    expect(parsePrefix6('2001:db8::1')).toBeNull();
  });
  it('cắt tiền tố không theo ranh giới nhóm, EUI-64 và solicited-node', () => {
    expect(network6('2001:db8:abcd:ffff::1', 52)).toBe('2001:DB8:ABCD:F000::');
    expect(isLinkLocal('febf::1')).toBe(true);
    expect(isLinkLocal('fec0::1')).toBe(false);
    expect(eui64('2001:db8:1::', [0x00, 0x1a, 0x2b, 0x3c, 0x4d, 0x5e])).toBe('2001:DB8:1:0:21A:2BFF:FE3C:4D5E');
    expect(solicitedNode('2001:db8::1:2a3b:4c5d')).toBe('FF02::1:FF3B:4C5D');
    expect(compare6('::', '2001::')).toBeLessThan(0);
  });
});

describe('lệnh IPv6', () => {
  it('"ip" không bị hiểu là viết tắt của "ipv6"', () => {
    const { outs, dev } = run(router(), ['ip unicast-routing', 'do show ip interface brief', 'do show ipv6 int brief']);
    expect(outs[0]).toContain('Invalid input');
    expect(dev.v6.routing).toBe(false);
    expect(outs[1]).toContain('IP-Address');
    expect(outs[2]).toContain('unassigned');
  });
  it('địa chỉ mới được thêm vào, không thay địa chỉ cũ; mỗi cổng có link-local', () => {
    const { last } = run(router(), ['int g0/0', 'no shutdown', 'ipv6 address 2001:db8:1::1/64', 'ipv6 address 2001:db8:2::1/64', 'do show ipv6 interface brief']);
    expect(last).toMatch(/\[up\/up\]\n {4}FE80::250:56FF:FEA1:B201\n {4}2001:DB8:1::1\n {4}2001:DB8:2::1/);
  });
  it('next hop link-local phải kèm cổng ra, và báo lỗi khi sai cú pháp', () => {
    const { outs, dev } = run(router(), ['ipv6 route 2001:db8:9::/64 fe80::2', 'ipv6 route 2001:db8:9::/64 g0/1 fe80::2', 'ipv6 route 2001:db8:9::/64 2001:db8::2 999', 'ipv6 route 2001:db8:9::/64', 'ipv6 address 2001:db8::1/64']);
    expect(outs[0]).toContain('link-local nexthop');
    expect(outs[1]).toBe('');
    expect(outs[2]).toContain('Invalid');
    expect(outs[3]).toContain('Incomplete');
    expect(outs[4]).toContain('Invalid');
    expect(dev.v6.routes).toHaveLength(1);
  });
  it('OSPFv3 cần ipv6 unicast-routing, IPv6 trên cổng và Router ID', () => {
    const a = run(router(), ['router ospfv3 1', 'ipv6 unicast-routing', 'int g0/0', 'ospfv3 1 ipv6 area 0', 'router ospfv3 1']);
    expect(a.outs[0]).toContain('not enabled');
    expect(a.outs[3]).toContain('IPV6 is not enabled');
    expect(a.outs[4]).toContain('NORTRID');
    expect(isError(a.outs[4]!)).toBe(false);
    expect(prompt(a.dev)).toBe('R1(config-router)#');
    const b = run(a.dev, ['address-family ipv6 unicast']);
    expect(prompt(b.dev)).toBe('R1(config-router-af)#');
    const c = run(b.dev, ['exit']);
    expect(prompt(c.dev)).toBe('R1(config-router)#');
    // Có IPv4 thì tự lấy được Router ID
    expect(run(c.dev, ['int g0/0', 'ip address 10.0.0.1 255.255.255.0', 'no shutdown', 'router ospfv3 1']).last).toBe('');
  });
  it('cú pháp cũ không nhận address-family và có dấu nhắc riêng', () => {
    const r = run(router(), ['ipv6 unicast-routing', 'ipv6 router ospf 1', 'address-family ipv6 unicast']);
    expect(r.last).toContain('Invalid');
    expect(prompt(r.dev)).toBe('R1(config-rtr)#');
  });
  it('switch không nhận lệnh IPv6', () => {
    const s = makeDevice({ kind: 'switch', hostname: 'SW1', links: [] });
    expect(run(s, ['enable', 'conf t', 'ipv6 unicast-routing']).last).toContain('Invalid');
  });
  it('running-config gõ lại được và cho cùng một cấu hình', () => {
    for (const id of ['ospfv3-don-vung', 'ospfv3-cu-phap-cu', 'ipv6-duong-tinh', 'ipv6-co-ban']) {
      const done = run(lab(id), LAB_BY_ID[id]!.solution);
      const cfg = run(done.dev, ['show running-config']).last.split('\n').slice(4).filter((l) => !/^(!|version|line | no ip address|end$)/.test(l.trimEnd()) && l.trim() !== '!');
      const fresh = makeDevice({ ...LAB_BY_ID[id]!.preset, setup: undefined });
      const back = run(fresh, ['enable', 'conf t', 'interface range g0/0 - 2', 'no shutdown', 'exit', ...cfg.map((l) => l.trim())]);
      back.outs.forEach((o, k) => expect(isError(o), `${id} dòng ${k}: ${o}`).toBe(false));
      expect(routes6(back.dev), id).toEqual(routes6(done.dev));
    }
  });
});

describe('định tuyến IPv6', () => {
  it('đường dự phòng chỉ vào bảng khi đường chính mất, /128 luôn thắng', () => {
    const { dev } = run(lab('ipv6-duong-tinh'), LAB_BY_ID['ipv6-duong-tinh']!.solution);
    const to20 = (d: Device) => routes6(d).filter((r) => r.net === '2001:DB8:20::' && r.len === 64).map((r) => [r.via, r.ad]);
    expect(to20(dev)).toEqual([['2001:DB8:12::2', 1]]);
    expect(to20(run(dev, ['conf t', 'int g0/1', 'shutdown']).dev)).toEqual([['2001:DB8:13::3', 200]]);
    expect(dev.events).toContain('ping6via:2001:DB8:20::53:GigabitEthernet0/2');
  });
  it('OSPFv3 (110) thắng đường tĩnh AD 200, thua đường tĩnh AD 1', () => {
    const { dev } = run(lab('ospfv3-don-vung'), LAB_BY_ID['ospfv3-don-vung']!.solution);
    const code = (d: Device) => routes6(d).find((r) => r.net === '2001:DB8:20::')!.code;
    expect(code(dev)).toBe('O');
    expect(code(run(dev, ['conf t', 'ipv6 route 2001:db8:20::/64 2001:db8:12::2 200']).dev)).toBe('O');
    expect(code(run(dev, ['conf t', 'ipv6 route 2001:db8:20::/64 2001:db8:12::2']).dev)).toBe('S');
  });
  it('mỗi lỗi riêng lẻ đều làm mất láng giềng; lệch MTU thì kẹt EXSTART và không có đường', () => {
    const { dev } = run(lab('ospfv3-don-vung'), LAB_BY_ID['ospfv3-don-vung']!.solution);
    const nbr = (lines: string[]) => ospf6Neighbors(run(dev, ['conf t', ...lines]).dev).map((n) => n.state);
    expect(nbr([])).toEqual(['FULL']);
    expect(nbr(['int g0/1', 'ospfv3 hello-interval 5'])).toEqual([]);
    expect(nbr(['int g0/1', 'ospfv3 dead-interval 20'])).toEqual([]);
    expect(nbr(['int g0/1', 'ospfv3 1 ipv6 area 1'])).toEqual([]);
    expect(nbr(['int g0/1', 'shutdown'])).toEqual([]);
    expect(nbr(['router ospfv3 1', 'router-id 2.2.2.2'])).toEqual([]);
    expect(nbr(['router ospfv3 1', 'no router-id'])).toEqual([]);
    expect(nbr(['router ospfv3 1', 'address-family ipv6 unicast', 'passive-interface default'])).toEqual([]);
    expect(nbr(['no ipv6 unicast-routing'])).toEqual([]);
    expect(nbr(['int g0/1', 'ipv6 mtu 1400'])).toEqual(['EXSTART']);
    expect(routes6(run(dev, ['conf t', 'int g0/1', 'ipv6 mtu 1400']).dev).some((r) => r.code === 'O')).toBe(false);
  });
});
