import type { Lesson, ModuleMeta } from '../types.ts';
import { MODULE0 } from './module0.ts';
import { MODULE0B } from './module0b.ts';
import { MODULE0C } from './module0c.ts';
import { MODULE0D } from './module0d.ts';
import { MODULE1 } from './module1.ts';
import { MODULE2 } from './module2.ts';
import { MODULE2B } from './module2b.ts';
import { MODULE2C } from './module2c.ts';
import { MODULE2D } from './module2d.ts';
import { MODULE1E_A } from './module1e.ts';
import { MODULE1E_B } from './module1e2.ts';
import { MODULE3_A } from './module3a.ts';
import { MODULE3_B } from './module3b.ts';
import { MODULE3_C } from './module3c.ts';
import { MODULE3_D } from './module3d.ts';
import { MODULE3_E } from './module3e.ts';
import { MODULE4_A } from './module4a.ts';
import { MODULE4_B } from './module4b.ts';
import { MODULE4_C } from './module4c.ts';
import { MODULE5 } from './module5.ts';
import { MODULE5_B } from './module5b.ts';
import { MODULE6 } from './module6.ts';
import { MODULE6B } from './module6b.ts';
import { MODULE7_A } from './module7a.ts';
import { MODULE7_B } from './module7b.ts';
import { MODULE7_C } from './module7c.ts';
import { MODULE8_A } from './module8a.ts';
import { MODULE8_B } from './module8b.ts';
import { MODULE9_A } from './module9a.ts';
import { MODULE9_B } from './module9b.ts';
import { MODULE10_A } from './module10a.ts';
import { MODULE10_B } from './module10b.ts';
import { MODULE11_A } from './module11a.ts';
import { MODULE11_B } from './module11b.ts';
import { MODULE1H_A } from './module1h.ts';
import { MODULE1H_B } from './module1h2.ts';

export const MODULES: ModuleMeta[] = [
  { id: 'm0', title: 'Tổng quan Data Center', blurb: 'Data center là gì, lịch sử, các loại, vai trò, ba trụ cột, hành trình điện-lạnh-mạng, bố cục, rack và nhãn, phòng cháy chữa cháy (khí sạch, nước, bọt), Tier, dự phòng, PUE, vòng đời, đơn vị, sự cố điển hình, ngày đầu đi làm, bảng thuật ngữ.' },
  { id: 'm1', title: 'Điện', blurb: 'Chuỗi điện từ lưới đến rack, máy biến áp, tủ hạ thế, máy phát và ATS, UPS và ắc quy, PDU và nguồn A/B, an toàn điện, xử lý sự cố.' },
  { id: 'm1e', title: 'Điện nâng cao: hướng kỹ sư điện', blurb: 'Mạch xoay chiều và hệ số công suất, ba pha, máy biến áp, ngắn mạch và chọn lọc bảo vệ, cáp và sụt áp, động cơ và biến tần, máy phát, UPS và ắc quy, nối đất và hài, tiêu chuẩn và lộ trình nghề.' },
  { id: 'm2', title: 'Lạnh', blurb: 'Nhiệt và nguyên lý làm lạnh, chu trình nén hơi và đồ thị P-h, chiller vận hành từng bước và bên trong máy nén, tháp giải nhiệt, vòng nước, staging và free cooling, CRAH, CRAC chính xác, luồng khí, môi trường, bảo trì, xử lý sự cố.' },
  { id: 'm3', title: 'Mạng: từ CCNA đến CCNP và mạng data center', blurb: 'Phần CCNA: OSI và TCP/IP, cáp, switching, IPv4 và IPv6, VLAN, STP, định tuyến, dịch vụ IP, an ninh, Wi-Fi, tự động hóa. Phần CCNP: OSPF nhiều vùng, EIGRP, multicast, QoS, VRF và đường hầm, SD-WAN, giám sát, Python. Phần data center: spine-leaf, BGP, VXLAN EVPN, ACI, UCS, mạng lưu trữ, sự cố, lộ trình thi.' },
  { id: 'm4', title: 'Vận hành NOC', blurb: 'Vai trò và ca trực, giám sát, ITIL, quản lý sự cố P1-P4, escalation, quản lý thay đổi và MOP, rủi ro và BCP, bàn giao ca, tài liệu, RCA, SLA, công suất, an ninh ra vào, giao tiếp, kịch bản thực hành, lộ trình nghề.' },
  { id: 'm5', title: 'Máy chủ, lưu trữ, ảo hóa', blurb: 'Máy chủ vật lý và đèn báo, lắp thiết bị vào rack, điện và cáp trong rack, BMC/IPMI/Redfish, lưu trữ và RAID, DAS/NAS/SAN, sao lưu 3-2-1 và RPO/RTO, ảo hóa và Kubernetes, vận hành máy chủ, AI và làm mát chất lỏng.' },
  { id: 'm6', title: 'Thiết kế, điện nhẹ, nghiệm thu, bền vững, chi phí, tuân thủ', blurb: 'Chọn địa điểm, tiêu chuẩn (Tier, TIA-942, EN 50600), cáp có cấu trúc, điện nhẹ (giám sát, cảm biến, camera, ra vào, chiếu sáng), nghiệm thu và thử tải, WUE và CUE, TCO, bảo hành và hợp đồng, chứng nhận và kiểm toán. Bổ sung cho CDCP và CDFOM.' },
  { id: 'm7', title: 'Quản lý vận hành cơ sở (nền cho CDFOM)', blurb: 'Theo 11 miền của CDFOM: mức dịch vụ và SLA, vai trò và RACI, bảo trì và CMMS, con người, ca kíp và đào tạo, an toàn lao động và giấy phép làm việc, an ninh và kỹ thuật xã hội, dự án và đường găng, ngân sách và nhà thầu, ứng phó khẩn cấp, môi trường, quản trị rủi ro và tuân thủ, chỉ số và kiểm toán, kế hoạch ôn thi.' },
  { id: 'm8', title: 'SOC Tier 1: triage và vận hành cảnh báo', blurb: 'Từ NOC sang SOC. Vai trò SOC và ba bậc, nền an ninh, Kill Chain và MITRE ATT&CK, nhật ký Windows và Linux, SIEM, triage cảnh báo, phân tích mạng, máy trạm và EDR, email lừa đảo, threat intelligence, chuyển giao sự cố cho Tier 2.' },
  { id: 'm9', title: 'SOC Tier 2: điều tra và ứng phó sự cố', blurb: 'Tư duy điều tra, pivot và dòng thời gian, Windows và Active Directory, mã độc cơ bản, pháp y số, ngăn chặn và khôi phục, kỹ thuật phát hiện và SOAR, an ninh riêng của data center, chỉ số và báo cáo, lộ trình và chứng chỉ. Nên học sau Tier 1.' },
  { id: 'm10', title: 'CERT: ứng phó và điều phối sự cố an ninh', blurb: 'CERT là gì và khác SOC, khung dịch vụ FIRST, dựng đội theo RFC 2350 và SIM3, pháp lý Việt Nam 2026 và mốc 24-72 giờ, chỉ huy sự cố, điều phối và TLP, tình báo mối đe dọa, lỗ hổng với SSVC, pháp y diện rộng, mã độc, ransomware, diễn tập, CERT trong data center, lộ trình nghề.' },
  { id: 'm11', title: 'CERT thực chiến: công cụ, pháp y, playbook', blurb: 'Bộ công cụ và thiết bị của đội, lệnh thu thập trên Windows, Linux, ESXi; đọc bằng chứng Windows, bộ nhớ, mạng, danh tính, BMC và BMS; tư duy phân tích; năm playbook theo giờ; mẫu báo cáo. Đi cùng phòng điều tra bốn vụ.' },
  { id: 'm1h', title: 'Điện dân dụng thực hành: nghề tay trái', blurb: 'Cho việc sửa điện gia đình và kiếm thêm: an toàn, dụng cụ và đo, dây và mối nối, tủ aptomat, chọn dây, công tắc và đèn cầu thang, thiết bị công suất lớn, nối đất, đi dây, khởi động từ, tìm lỗi, nhận việc. Không nằm trong lộ trình NOC.' },
];

/** Các mô-đun sẽ có (chưa có bài). Hiển thị ở trang Bài học để người học thấy lộ trình. */
export const UPCOMING: { title: string; note: string }[] = [];

/** Thứ tự bài trong mô-đun Lạnh: bài nâng cao xen vào sau bài cơ bản cùng chủ đề. */
const M2_ORDER = ['m2-heat', 'm2-ac-basics', 'm2-cycle', 'm2-ph', 'm2-chiller', 'm2-chiller-run', 'm2-compressor', 'm2-tower', 'm2-loop', 'm2-staging', 'm2-air', 'm2-precision', 'm2-env', 'm2-maint', 'm2-trouble'];
const M2_ALL = [...MODULE2, ...MODULE2B, ...MODULE2C, ...MODULE2D];
const m2Sorted = M2_ORDER.map((id) => M2_ALL.find((l) => l.id === id)).filter((l): l is Lesson => l !== undefined);

const M0_ORDER = ['m0-what', 'm0-evolution', 'm0-types', 'm0-roles', 'm0-pillars', 'm0-journey', 'm0-layout', 'm0-rack', 'm0-labels', 'm4-fire', 'm4-fire-water', 'm0-tier', 'm0-redundancy', 'm0-pue', 'm0-lifecycle', 'm0-units', 'm0-failures', 'm0-firstday', 'm0-glossary'];
const M0_ALL = [...MODULE0, ...MODULE0B, ...MODULE0C, ...MODULE0D];
const m0Sorted = M0_ORDER.map((id) => M0_ALL.find((l) => l.id === id)).filter((l): l is Lesson => l !== undefined);

/** Thứ tự bài trong m7: đi theo 11 miền công khai của CDFOM, bài ôn thi ở cuối. */
const M6_ORDER = ['m6-design', 'm6-cabling', 'm6-elv', 'm6-sensing', 'm6-security-tech', 'm6-lighting', 'm6-commissioning', 'm6-green', 'm6-cost', 'm6-warranty', 'm6-compliance'];
const m6Sorted = [...MODULE6, ...MODULE6B].sort((a, b) => M6_ORDER.indexOf(a.id) - M6_ORDER.indexOf(b.id));
const M7_ORDER = ['m7-fm-role', 'm7-service', 'm7-maintenance', 'm7-people', 'm7-staffing', 'm7-ohs', 'm7-secmgmt', 'm7-projects', 'm7-schedule', 'm7-budget', 'm7-emergency', 'm7-envmgmt', 'm7-grc', 'm7-kpi', 'm7-exam'];
const M7_ALL = [...MODULE7_A, ...MODULE7_B, ...MODULE7_C];
const m7Sorted = M7_ORDER.map((id) => M7_ALL.find((l) => l.id === id)).filter((l): l is Lesson => l !== undefined);

const M3_ORDER = [
  'm3-intro', 'm3-osi', 'm3-phys', 'm3-switch', 'm3-ip', 'm3-ipv6', 'm3-vlan', 'm3-stp', 'm3-edgeport', 'm3-routing', 'm3-ospfv3', 'm3-services', 'm3-dnsdiag', 'm3-security', 'm3-l2guard', 'm3-devfiles', 'm3-wlan', 'm3-client', 'm3-auto', 'm3-ansible', 'm3-ainet',
  'm3-ospf-adv', 'm3-eigrp', 'm3-multicast', 'm3-qos', 'm3-tunnel', 'm3-sdwan', 'm3-assurance', 'm3-python',
  'm3-dcnet', 'm3-bgp', 'm3-vxlan', 'm3-aci', 'm3-ucs', 'm3-storagenet', 'm3-ops', 'm3-trouble', 'm3-ccnp',
];
const m3Raw = [...MODULE3_A, ...MODULE3_B, ...MODULE3_C, ...MODULE3_D, ...MODULE3_E];
const m3Sorted = [...m3Raw].sort((a, b) => M3_ORDER.indexOf(a.id) - M3_ORDER.indexOf(b.id));

const M8_ORDER = ['m8-soc-role', 'm8-fundamentals', 'm8-frameworks', 'm8-logs', 'm8-siem', 'm8-triage', 'm8-network', 'm8-endpoint', 'm8-email', 'm8-intel', 'm8-handoff'];
const M8_ALL = [...MODULE8_A, ...MODULE8_B];
const m8Sorted = M8_ORDER.map((id) => M8_ALL.find((l) => l.id === id)).filter((l): l is Lesson => l !== undefined);
const M9_ORDER = ['m9-t2-role', 'm9-investigation', 'm9-windows-ad', 'm9-malware', 'm9-forensics', 'm9-contain', 'm9-detection', 'm9-dc-security', 'm9-metrics', 'm9-career'];
const M9_ALL = [...MODULE9_A, ...MODULE9_B];
const m9Sorted = M9_ORDER.map((id) => M9_ALL.find((l) => l.id === id)).filter((l): l is Lesson => l !== undefined);

const m10Sorted = [...MODULE10_A, ...MODULE10_B];
/** Hai bài lắp rack đứng ngay sau bài máy chủ. */
const m5Sorted = MODULE5.flatMap((l) => (l.id === 'm5-server' ? [l, ...MODULE5_B] : [l]));

export const LESSONS: Lesson[] = [...m0Sorted, ...MODULE1, ...MODULE1E_A, ...MODULE1E_B, ...m2Sorted, ...m3Sorted, ...MODULE4_A, ...MODULE4_B, ...MODULE4_C, ...m5Sorted, ...m6Sorted, ...m7Sorted, ...m8Sorted, ...m9Sorted, ...m10Sorted, ...MODULE11_A, ...MODULE11_B, ...MODULE1H_A, ...MODULE1H_B];
export const LESSON_BY_ID: Record<string, Lesson> = Object.fromEntries(LESSONS.map((l) => [l.id, l]));
