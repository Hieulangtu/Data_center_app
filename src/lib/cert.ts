// Logic thuần cho các công cụ CERT: cây quyết định SSVC, tự chấm SIM3, mốc báo cáo sự cố theo Nghị định 331/2026/NĐ-CP.

/* ---------- SSVC cho bên triển khai (deployer) ---------- */
export const EXPLOIT = ['none', 'poc', 'active'] as const;
export const EXPOSURE = ['small', 'controlled', 'open'] as const;
export const IMPACT = ['low', 'medium', 'high', 'very high'] as const;
export type Exploit = (typeof EXPLOIT)[number];
export type Exposure = (typeof EXPOSURE)[number];
export type Impact = (typeof IMPACT)[number];
export type Priority = 'defer' | 'scheduled' | 'out-of-cycle' | 'immediate';

/** Bảng "Deployer Patch Application Priority" 1.0.0 của CERT/CC, 72 dòng theo đúng thứ tự gốc:
 *  Exploitation > System Exposure > Automatable (no, yes) > Human Impact. D defer, S scheduled, O out-of-cycle, I immediate. */
const TABLE = 'DDSSDSSSDSSSSSSSDSSSSSSODSSSSSSSDSSSSSSOSSSOSSOOSSOOSOOOSSOOOOOOSOOIOOII';
const NAME: Record<string, Priority> = { D: 'defer', S: 'scheduled', O: 'out-of-cycle', I: 'immediate' };
export function ssvc(e: Exploit, x: Exposure, automatable: boolean, h: Impact): Priority {
  return NAME[TABLE[EXPLOIT.indexOf(e) * 24 + EXPOSURE.indexOf(x) * 8 + (automatable ? 4 : 0) + IMPACT.indexOf(h)]];
}

/* ---------- SIM3: 11 tham số FIRST bắt buộc kèm mức tối thiểu ---------- */
export interface Param { id: string; name: string; vi: string; min: number; ask: string }
export const FIRST_PARAMS: Param[] = [
  { id: 'O-1', name: 'Mandate', vi: 'Nhiệm vụ được giao', min: 3, ask: 'Có văn bản cấp trên giao nhiệm vụ cho đội không?' },
  { id: 'O-2', name: 'Constituency', vi: 'Đối tượng phục vụ', min: 3, ask: 'Đội phục vụ ai: những tổ chức, dải IP, tên miền nào?' },
  { id: 'O-3', name: 'Authority', vi: 'Thẩm quyền', min: 3, ask: 'Đội được tự cô lập máy, hay chỉ được khuyến nghị?' },
  { id: 'O-4', name: 'Responsibility', vi: 'Trách nhiệm', min: 3, ask: 'Đội chịu trách nhiệm về kết quả nào?' },
  { id: 'O-5', name: 'Service Description', vi: 'Mô tả dịch vụ', min: 3, ask: 'Có bản mô tả dịch vụ và cách liên hệ, ví dụ theo RFC 2350?' },
  { id: 'O-10', name: 'Organisational Framework', vi: 'Khung tổ chức', min: 3, ask: 'Có tài liệu gom mọi điều trên thành một bộ thống nhất?' },
  { id: 'H-1', name: 'Code of Conduct', vi: 'Quy tắc ứng xử', min: 2, ask: 'Có quy tắc đạo đức nghề nghiệp cho thành viên?' },
  { id: 'H-2', name: 'Staff Resilience', vi: 'Độ dày nhân sự', min: 2, ask: 'Có từ ba người trở lên để một người nghỉ mà đội vẫn chạy?' },
  { id: 'H-7', name: 'External Networking', vi: 'Kết nối bên ngoài', min: 2, ask: 'Thành viên có gặp gỡ, trao đổi với đội khác đều đặn?' },
  { id: 'P-1', name: 'Escalation to Governance Level', vi: 'Báo lên cấp lãnh đạo', min: 3, ask: 'Có quy trình báo sự cố lớn lên ban lãnh đạo?' },
  { id: 'P-11', name: 'Secure Information Handling', vi: 'Xử lý thông tin an toàn', min: 2, ask: 'Có quy trình cho thông tin mật, gồm cả TLP?' },
];
export const SIM3_LEVELS = ['Chưa có hoặc không biết', 'Có làm nhưng chưa viết ra', 'Đã viết, chưa được duyệt', 'Đã viết và trưởng đội trở lên duyệt', 'Được cấp trên trưởng đội kiểm tra định kỳ'] as const;
export const sim3Gaps = (v: Record<string, number>) => FIRST_PARAMS.filter((p) => (v[p.id] ?? 0) < p.min).map((p) => ({ ...p, gap: p.min - (v[p.id] ?? 0) })).sort((a, b) => b.gap - a.gap);

/* ---------- Mốc báo cáo ---------- */
export interface Incident { serious: boolean; urgent: boolean; personal: boolean }
export interface Deadline { at: Date; what: string; basis: string; now?: boolean }
const H = 3_600_000;
/** Mốc tính từ lúc PHÁT HIỆN. Chỉ để luyện: việc phân loại và nơi nhận do pháp chế và cơ quan có thẩm quyền quyết định. */
export function deadlines(found: Date, i: Incident): Deadline[] {
  const at = (h: number) => new Date(found.getTime() + h * H);
  const out: Deadline[] = [];
  if (i.urgent) out.push({ at: found, now: true, what: 'Báo ngay cho cơ quan chuyên trách', basis: 'Nghị định 331/2026, Điều 31 khoản 2 điểm d: có dấu hiệu xâm phạm an ninh quốc gia, trật tự xã hội hoặc gây gián đoạn nghiêm trọng' });
  if (i.serious) out.push({ at: at(24), what: 'Thông báo ban đầu về sự cố nghiêm trọng', basis: 'Nghị định 331/2026, Điều 31 khoản 2 điểm d: trong 24 giờ kể từ khi phát hiện' });
  out.push({ at: at(72), what: 'Báo cáo nguyên nhân, phạm vi ảnh hưởng, biện pháp khắc phục (sự cố phức tạp: báo cáo sơ bộ rồi cập nhật)', basis: 'Nghị định 331/2026, Điều 31 khoản 2 điểm d: trong 72 giờ kể từ thời điểm phát hiện' });
  if (i.personal) out.push({ at: at(72), what: 'Thông báo vi phạm dữ liệu cá nhân: nghĩa vụ riêng, hồ sơ riêng', basis: 'Luật Bảo vệ dữ liệu cá nhân 91/2025/QH15: mốc 72 giờ; điều kiện và cách tính do pháp chế xác nhận' });
  return out;
}

/* ---------- Ước lượng thời gian sao chép ổ đĩa và dung lượng lưu gói tin ---------- */

/** Số giờ chép một ổ (TB thập phân) ở tốc độ MB/s; kiểm tra lại mã băm là thêm một lượt đọc. */
export const imageHours = (tb: number, mbps: number, verify: boolean): number => (mbps > 0 ? ((tb * 1e6) / mbps / 3600) * (verify ? 2 : 1) : 0);
/** TB mỗi ngày khi lưu toàn bộ gói tin ở mức tải trung bình Gbps. 1 Gbps là 10,8 TB/ngày. */
export const pcapTbPerDay = (gbps: number): number => (gbps * 86_400) / 8 / 1000;
