/** Hàm phụ cho địa chỉ IPv6 (lab CLI). Địa chỉ luôn được lưu ở dạng IOS: chữ hoa, rút gọn bằng "::". */

/** Đổi chuỗi thành 8 nhóm 16 bit. Không nhận dạng nhúng IPv4 (::ffff:1.2.3.4). */
export function groups6(s: string): number[] | null {
  const halves = s.split('::');
  if (halves.length > 2) return null;
  const read = (part: string): number[] | null => {
    if (part === '') return [];
    const out: number[] = [];
    for (const g of part.split(':')) {
      if (!/^[0-9a-f]{1,4}$/i.test(g)) return null;
      out.push(parseInt(g, 16));
    }
    return out;
  };
  const a = read(halves[0]!);
  if (!a) return null;
  if (halves.length === 1) return a.length === 8 ? a : null;
  const b = read(halves[1]!);
  if (!b || a.length + b.length > 7) return null;
  return [...a, ...Array<number>(8 - a.length - b.length).fill(0), ...b];
}

export function format6(g: readonly number[]): string {
  let at = -1;
  let len = 1;
  for (let i = 0; i < 8; i++) {
    let e = i;
    while (e < 8 && g[e] === 0) e++;
    if (e - i > len) { at = i; len = e - i; }
    i = Math.max(i, e);
  }
  const hex = (x: readonly number[]) => x.map((v) => v.toString(16).toUpperCase()).join(':');
  return at < 0 ? hex(g) : `${hex(g.slice(0, at))}::${hex(g.slice(at + len))}`;
}

export const isIp6 = (s: string): boolean => groups6(s) !== null;
/** Dạng chuẩn để so sánh; trả lại chuỗi cũ nếu không phải IPv6. */
export function norm6(s: string): string { const g = groups6(s); return g ? format6(g) : s; }

export interface Prefix6 { ip: string; len: number }
/** Đọc "2001:db8::1/64", giữ nguyên phần máy. */
export function parsePrefix6(s: string): Prefix6 | null {
  const m = /^([^/]+)\/(\d{1,3})$/.exec(s);
  if (!m || Number(m[2]) > 128 || !isIp6(m[1]!)) return null;
  return { ip: norm6(m[1]!), len: Number(m[2]) };
}

export function network6(ip: string, len: number): string {
  const g = groups6(ip) ?? Array<number>(8).fill(0);
  return format6(g.map((v, i) => {
    const bits = Math.min(16, Math.max(0, len - i * 16));
    return bits === 0 ? 0 : v & ((0xffff << (16 - bits)) & 0xffff);
  }));
}
export const inPrefix6 = (ip: string, net: string, len: number): boolean => isIp6(ip) && network6(ip, len) === network6(net, len);
export const isLinkLocal = (ip: string): boolean => inPrefix6(ip, 'FE80::', 10);
export const isMulticast6 = (ip: string): boolean => inPrefix6(ip, 'FF00::', 8);

export function compare6(a: string, b: string): number {
  const x = groups6(a) ?? [];
  const y = groups6(b) ?? [];
  for (let i = 0; i < 8; i++) if (x[i] !== y[i]) return (x[i] ?? 0) - (y[i] ?? 0);
  return 0;
}

/** Ghép tiền tố /64 với định danh modified EUI-64: chèn FFFE vào giữa MAC và đảo bit thứ bảy. */
export function eui64(prefix: string, mac: readonly number[]): string {
  const b = [mac[0]! ^ 0x02, mac[1]!, mac[2]!, 0xff, 0xfe, mac[3]!, mac[4]!, mac[5]!];
  const host = [0, 2, 4, 6].map((i) => b[i]! * 256 + b[i + 1]!);
  return format6([...(groups6(network6(prefix, 64)) ?? []).slice(0, 4), ...host]);
}

/** Địa chỉ solicited-node multicast: FF02::1:FF + 24 bit cuối. */
export function solicitedNode(ip: string): string {
  const g = groups6(ip)!;
  return format6([0xff02, 0, 0, 0, 0, 1, 0xff00 | (g[6]! & 0xff), g[7]!]);
}
