/** Hàm phụ cho địa chỉ IPv4 (dùng cho lab CLI). */

export function ipToInt(ip: string): number | null {
  const p = ip.split('.');
  if (p.length !== 4) return null;
  let n = 0;
  for (const part of p) {
    if (!/^\d{1,3}$/.test(part)) return null;
    const v = Number(part);
    if (v > 255) return null;
    n = n * 256 + v;
  }
  return n;
}

export function intToIp(n: number): string {
  return [(n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255].join('.');
}

export function isIp(s: string): boolean {
  return ipToInt(s) !== null;
}

/** Mặt nạ hợp lệ: các bit 1 liên tục từ trái. */
export function isMask(s: string): boolean {
  const n = ipToInt(s);
  if (n === null) return false;
  const inv = (~n) >>> 0;
  return (inv & (inv + 1)) === 0;
}

export function maskToPrefix(mask: string): number {
  const n = ipToInt(mask) ?? 0;
  let c = 0;
  for (let i = 31; i >= 0; i--) {
    if ((n >>> i) & 1) c++;
    else break;
  }
  return c;
}

export function prefixToMask(p: number): string {
  return intToIp(p === 0 ? 0 : (0xffffffff << (32 - p)) >>> 0);
}

export function networkOf(ip: string, mask: string): string {
  return intToIp(((ipToInt(ip) ?? 0) & (ipToInt(mask) ?? 0)) >>> 0);
}

export function inSubnet(ip: string, net: string, mask: string): boolean {
  const a = ipToInt(ip);
  const b = ipToInt(net);
  const m = ipToInt(mask);
  if (a === null || b === null || m === null) return false;
  return ((a & m) >>> 0) === ((b & m) >>> 0);
}

/** Khớp địa chỉ với mạng và wildcard (dùng cho lệnh network của OSPF). */
export function matchesWildcard(ip: string, net: string, wildcard: string): boolean {
  const a = ipToInt(ip);
  const b = ipToInt(net);
  const w = ipToInt(wildcard);
  if (a === null || b === null || w === null) return false;
  const m = (~w) >>> 0;
  return ((a & m) >>> 0) === ((b & m) >>> 0);
}

export function isWildcard(s: string): boolean {
  const n = ipToInt(s);
  if (n === null) return false;
  return (n & (n + 1)) === 0;
}
