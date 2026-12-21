export const HOURS_PER_YEAR = 8760;

/** Giờ ngừng tối đa mỗi năm ứng với độ sẵn sàng (đơn vị %). */
export function downtimeHours(availabilityPercent: number): number {
  const a = Math.min(100, Math.max(0, availabilityPercent));
  return (1 - a / 100) * HOURS_PER_YEAR;
}

const nf = (n: number, d = 2) =>
  n.toLocaleString('vi-VN', { maximumFractionDigits: d, minimumFractionDigits: 0 });

/** Chuỗi dễ đọc: giờ, phút hoặc giây. */
export function formatDowntime(hours: number): string {
  if (hours >= 24) return `${nf(hours / 24, 1)} ngày (${nf(hours, 1)} giờ)`;
  if (hours >= 1) return `${nf(hours, 2)} giờ`;
  const minutes = hours * 60;
  if (minutes >= 1) return `${nf(minutes, 1)} phút`;
  return `${nf(minutes * 60, 1)} giây`;
}

export function pue(totalKw: number, itKw: number): number {
  if (itKw <= 0) return NaN;
  return totalKw / itKw;
}

/** DCiE theo phần trăm = 100 / PUE */
export function dcie(totalKw: number, itKw: number): number {
  if (totalKw <= 0) return NaN;
  return (itKw / totalKw) * 100;
}

export const KW_TO_BTUH = 3412.14;
export const KW_PER_RT = 3.517;

/** Công suất thực (kW) của tải ba pha: √3 × U(dây) × I × cosφ / 1000. */
export function threePhaseKw(volts: number, amps: number, pf: number): number {
  return (Math.sqrt(3) * volts * amps * pf) / 1000;
}
/** Công suất biểu kiến (kVA) của tải ba pha. */
export function threePhaseKva(volts: number, amps: number): number {
  return (Math.sqrt(3) * volts * amps) / 1000;
}
/** Lưu lượng gió (m³/h) cần để mang đi `kw` nhiệt với độ chênh nhiệt `dtK` (K). Không khí: 1,2 kg/m³, 1,005 kJ/(kg·K). */
export function airflowM3h(kw: number, dtK: number): number {
  return dtK > 0 ? (kw * 3600) / (1.2 * 1.005 * dtK) : NaN;
}
/** Lưu lượng nước (m³/h) cần để mang đi `kw` nhiệt với độ chênh nhiệt `dtK`. Nước: 4,186 kJ/(kg·K), 1000 kg/m³. */
export function waterFlowM3h(kw: number, dtK: number): number {
  return dtK > 0 ? (kw * 3.6) / (4.186 * dtK) : NaN;
}
/** Ước lượng thời gian chạy ắc quy (phút), lý tưởng, bỏ qua hiệu ứng xả nhanh. */
export function batteryMinutes(strings: number, ah: number, volts: number, usable: number, loadKw: number, eff: number): number {
  if (loadKw <= 0 || eff <= 0) return NaN;
  const wh = strings * ah * volts * usable;
  return ((wh * eff) / (loadKw * 1000)) * 60;
}

/* ---------- Làm lạnh: hiệu suất ---------- */
/** COP = công suất lạnh / công suất điện (cùng đơn vị kW). */
export const cop = (coolingKw: number, electricKw: number): number => (electricKw > 0 ? coolingKw / electricKw : NaN);
/** kW điện trên mỗi tấn lạnh (RT). Thấp hơn là tốt hơn. */
export const kwPerRt = (coolingKw: number, electricKw: number): number => (coolingKw > 0 ? electricKw / (coolingKw / KW_PER_RT) : NaN);
/** EER (BTU/h trên W) = COP × 3,412. */
export const eer = (coolingKw: number, electricKw: number): number => cop(coolingKw, electricKw) * 3.41214;

/* ---------- Điện nâng cao ---------- */
/** Dòng định mức phía thứ cấp máy biến áp ba pha (A). */
export const transformerIn = (kva: number, volts: number): number => (kva * 1000) / (Math.sqrt(3) * volts);
/** Dòng ngắn mạch ba pha gần máy biến áp (kA), coi lưới phía sơ cấp có công suất vô hạn: Isc = In / (%Z/100). */
export const shortCircuitKa = (kva: number, volts: number, zPercent: number): number => (zPercent > 0 ? transformerIn(kva, volts) / (zPercent / 100) / 1000 : NaN);
/** kvar cần bù để nâng cosφ từ pf1 lên pf2 với tải P (kW). */
export function kvarToCorrect(pKw: number, pf1: number, pf2: number): number {
  if (pf1 <= 0 || pf1 > 1 || pf2 <= 0 || pf2 > 1) return NaN;
  return pKw * (Math.tan(Math.acos(pf1)) - Math.tan(Math.acos(pf2)));
}
/**
 * Sụt áp ba pha (V) = √3 × I × L × (R·cosφ + X·sinφ), L tính bằng km, R và X bằng Ω/km.
 * R = ρ / S với ρ là điện trở suất ở nhiệt độ làm việc (Ω·mm²/m) và S là tiết diện (mm²).
 */
export function voltDrop3ph(amps: number, lengthM: number, sectionMm2: number, rho: number, xOhmPerKm: number, pf: number): number {
  const rOhmPerKm = (rho / sectionMm2) * 1000;
  const sin = Math.sqrt(Math.max(0, 1 - pf * pf));
  return Math.sqrt(3) * amps * (lengthM / 1000) * (rOhmPerKm * pf + xOhmPerKm * sin);
}

/* ---------- Mạng ---------- */
export interface Subnet {
  network: string;
  broadcast: string;
  mask: string;
  wildcard: string;
  first: string;
  last: string;
  hosts: number;
  binary: string;
}
const toInt = (parts: number[]) => ((parts[0] << 24) | (parts[1] << 16) | (parts[2] << 8) | parts[3]) >>> 0;
const toIp = (n: number) => [n >>> 24, (n >>> 16) & 255, (n >>> 8) & 255, n & 255].join('.');
/** Phân tích địa chỉ IPv4 và độ dài tiền tố; trả về null nếu không hợp lệ. */
export function parseSubnet(ip: string, prefix: number): Subnet | null {
  const parts = ip.trim().split('.');
  if (parts.length !== 4 || !Number.isInteger(prefix) || prefix < 0 || prefix > 32) return null;
  const nums = parts.map((p) => (/^\d{1,3}$/.test(p) ? Number(p) : NaN));
  if (nums.some((n) => !(n >= 0 && n <= 255))) return null;
  const addr = toInt(nums);
  const mask = prefix === 0 ? 0 : (0xffffffff << (32 - prefix)) >>> 0;
  const net = (addr & mask) >>> 0;
  const bc = (net | (~mask >>> 0)) >>> 0;
  const total = 2 ** (32 - prefix);
  const hosts = prefix >= 31 ? (prefix === 31 ? 2 : 1) : total - 2;
  const first = prefix >= 31 ? net : net + 1;
  const last = prefix >= 31 ? bc : bc - 1;
  const bin = (n: number) => [n >>> 24, (n >>> 16) & 255, (n >>> 8) & 255, n & 255].map((o) => o.toString(2).padStart(8, '0')).join('.');
  return { network: toIp(net), broadcast: toIp(bc), mask: toIp(mask), wildcard: toIp(~mask >>> 0), first: toIp(first), last: toIp(last), hosts, binary: bin(addr) };
}
/** Tỷ lệ quá tải (oversubscription) của một leaf: băng thông xuống server so với băng thông lên spine. */
export const oversubscription = (downPorts: number, downGbps: number, upPorts: number, upGbps: number): number => (upPorts > 0 && upGbps > 0 ? (downPorts * downGbps) / (upPorts * upGbps) : NaN);
