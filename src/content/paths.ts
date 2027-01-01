export interface Domain {
  name: string;
  /** Trọng số trong đề thi (nếu có công bố), ví dụ "20%" */
  weight?: string;
  topics: string[];
  /** Mô-đun hoặc bài trong app phủ nội dung này (id mô-đun) */
  module?: string;
  /** Các bài cụ thể phủ miền này (id bài học) */
  lessons?: string[];
  /** Phần của miền này chưa có bài riêng trong app (nói thẳng để người học biết học thêm ở đâu) */
  gaps?: string;
}

export interface LearningPath {
  id: string;
  title: string;
  cert: string;
  blurb: string;
  /** 'ready': đã có bài; 'building': đang dựng; 'planned': đã lên kế hoạch */
  status: 'ready' | 'building' | 'planned';
  /** Mô-đun bài học thuộc lộ trình này (id trong lessons) */
  modules: string[];
  accent: 'power' | 'cooling' | 'network' | 'primary';
  /** Blueprint chính thức, dùng để đối chiếu độ phủ. Luôn cần kiểm chứng với nguồn chính thức. */
  blueprint: Domain[];
  blueprintSource: string;
  honestNote: string;
}

export const PATHS: LearningPath[] = [
  {
    id: 'dc-core',
    title: 'Nền tảng Data Center',
    cert: 'Nền cho CDCP và phỏng vấn NOC',
    blurb: 'Tổng quan, ba trụ cột, bố cục, Tier, dự phòng, PUE. Điểm xuất phát cho mọi thứ còn lại.',
    status: 'ready',
    modules: ['m0', 'm1', 'm1e', 'm2', 'm3', 'm4', 'm5', 'm6'],
    accent: 'primary',
    blueprint: [],
    blueprintSource: '',
    honestNote: 'Đã có 19 bài tổng quan (gồm phòng cháy chữa cháy: phát hiện sớm, khí sạch, nước và bọt), 8 bài Điện, 10 bài Điện nâng cao, 15 bài Lạnh (gồm nguyên lý điều hòa, chiller vận hành từng bước, staging và free cooling), 30 bài Mạng (CCNA, CCNP và mạng data center), 16 bài Vận hành NOC (gồm cả an ninh ra vào, công suất và giao tiếp), 7 bài Máy chủ, lưu trữ, ảo hóa và 5 bài Thiết kế, cáp, bền vững, chi phí, tuân thủ. Phần luyện tập có câu hỏi trắc nghiệm và phỏng vấn, ca trực mô phỏng, hàng đợi ticket và lab mạng.',
  },
  {
    id: 'cdcp',
    title: 'CDCP: Certified Data Centre Professional',
    cert: 'EPI (Enterprise Products Integration)',
    blurb: 'Chứng chỉ nền về thiết kế, hạ tầng và vận hành data center.',
    status: 'ready',
    modules: ['m0', 'm1', 'm1e', 'm2', 'm3', 'm4', 'm5', 'm6'],
    accent: 'primary',
    blueprint: [
      { name: 'Tổng quan và khái niệm data center', topics: ['Các loại và thành phần', 'Tier và dự phòng', 'Các chuẩn liên quan'], module: 'm0' },
      { name: 'Điện', topics: ['Phân phối, UPS, máy phát, nối đất', 'Dự phòng và giám sát điện'], module: 'm1e' },
      { name: 'Làm mát', topics: ['Luồng khí', 'CRAC/CRAH, chiller', 'Môi trường (nhiệt độ, độ ẩm)'], module: 'm2' },
      { name: 'Cáp và kết nối', topics: ['Cáp có cấu trúc', 'Quang và đồng', 'Quản lý cáp'], module: 'm6' },
      { name: 'Phòng cháy, an ninh, an toàn', topics: ['Phát hiện và chữa cháy', 'Kiểm soát ra vào'], module: 'm4', lessons: ['m4-fire', 'm4-fire-water', 'm4-access'] },
      { name: 'Vận hành và bảo trì', topics: ['Quy trình', 'Giám sát', 'Quản lý thay đổi'], module: 'm4' },
    ],
    blueprintSource: 'Danh sách chủ đề là tổng hợp theo mô tả công khai của chương trình CDCP. Cần đối chiếu với đề cương chính thức của EPI trước khi coi là đầy đủ.',
    honestNote: 'Chương trình CDCP có giáo trình riêng, có bản quyền. App này dạy các chủ đề tương ứng bằng lời diễn đạt riêng; nó không thay thế giáo trình chính thức và không đảm bảo đạt chứng chỉ.',
  },
  {
    id: 'cdfom',
    title: 'CDFOM: Certified Data Centre Facilities Operations Manager',
    cert: 'EPI, chứng nhận bởi EXIN',
    blurb: 'Chứng chỉ cho người quản lý vận hành cơ sở data center. Khóa 3 ngày; thi 60 câu trắc nghiệm trong 90 phút, đóng tài liệu, cần đúng 42 câu (70%); hiệu lực 3 năm. Nên học CDCP trước.',
    status: 'ready',
    modules: ['m4', 'm6', 'm7'],
    accent: 'primary',
    blueprint: [
      { name: 'Service Level Management', topics: ['Danh mục dịch vụ, phân tích nhu cầu', 'SLA, OLA, hợp đồng nhà cung cấp', 'Cải tiến dịch vụ (SIP), báo cáo'], module: 'm7', lessons: ['m7-service', 'm4-sla', 'm4-itil'] },
      { name: 'The Data Center Organization', topics: ['Vai trò, RACI, cơ cấu đội', 'Ca kíp, kỹ năng, đào tạo', 'Thuê ngoài'], module: 'm7', lessons: ['m7-fm-role', 'm7-people', 'm7-staffing', 'm4-role'] },
      { name: 'Managing Safety & Statutory Requirements', topics: ['Đánh giá rủi ro công việc, RAMS', 'Giấy phép làm việc, LOTO', 'Yêu cầu pháp lý, phòng cháy'], module: 'm7', lessons: ['m7-ohs', 'm1-safe', 'm4-fire', 'm4-fire-water'] },
      { name: 'Managing Physical Security', topics: ['Quyền ra vào, rà soát', 'Kỹ thuật xã hội', 'Sự cố an ninh'], module: 'm7', lessons: ['m7-secmgmt', 'm4-access', 'm6-security-tech'] },
      { name: 'Facilities Management', topics: ['Chiến lược bảo trì, CMMS', 'Công suất, tài sản, vòng đời', 'Ngân sách, nhà thầu'], module: 'm7', lessons: ['m7-maintenance', 'm4-capacity', 'm7-budget', 'm6-warranty', 'm6-commissioning'] },
      { name: 'Data Center Operations', topics: ['Quy trình sự cố, thay đổi, vấn đề', 'Bàn giao ca, tài liệu SOP', 'MAC, nghiệm thu'], module: 'm4', lessons: ['m4-incident', 'm4-change', 'm4-handover', 'm4-docs', 'm4-rca', 'm7-projects', 'm6-commissioning'] },
      { name: 'Monitoring / Reporting / Control', topics: ['BMS, DCIM, ngưỡng cảnh báo', 'Chỉ số và báo cáo', 'Kiểm toán, PDCA'], module: 'm7', lessons: ['m4-monitor', 'm7-kpi', 'm4-sla', 'm6-elv', 'm6-sensing'] },
      { name: 'Project Management', topics: ['WBS, đường găng, Gantt', 'Theo dõi EV, SPI, CPI', 'Kiểm soát thay đổi phạm vi'], module: 'm7', lessons: ['m7-projects', 'm7-schedule'] },
      { name: 'Environment Sustainability', topics: ['PUE, WUE, CUE', 'ISO 14001 và 50001', 'Chất làm lạnh, rác thải điện tử'], module: 'm6', lessons: ['m6-green', 'm7-envmgmt'] },
      { name: 'Organizational Resilience', topics: ['Kế hoạch liên tục kinh doanh', 'Ứng phó khẩn cấp, diễn tập'], module: 'm4', lessons: ['m4-risk', 'm7-emergency'] },
      { name: 'Governance, Risk and Compliance', topics: ['Chính sách, sổ tuân thủ', 'Kiểm toán nội bộ, ba tuyến', 'Chứng nhận và kiểm toán ngoài'], module: 'm7', lessons: ['m7-grc', 'm6-compliance', 'm4-risk'] },
    ],
    blueprintSource: 'Tên 11 miền, thời lượng và thông tin thi lấy từ trang công khai của EPI (epi-ap.com/cdfom) và trang của EXIN. Hai trang này chỉ liệt kê miền và một vài ý nhỏ; giáo trình chi tiết có bản quyền, chỉ có khi đăng ký khóa học. Chủ đề con trong bảng là suy luận từ tên miền và thực hành ngành, cần đối chiếu với giáo trình chính thức.',
    honestNote: 'Cả 11 miền đã có bài tương ứng ở m4, m6, m7. Điều chưa làm được: xác nhận từng chủ đề con theo giáo trình chính thức, vì giáo trình chỉ phát cho người học khóa. Nên học CDCP trước. Trước kỳ thi, hãy đăng ký khóa chính thức hoặc xin đề cương chi tiết từ đơn vị đào tạo, rồi đánh dấu chủ đề còn thiếu. Con số thi (60 câu, 90 phút, 42 câu đúng) lấy từ EPI và EXIN; một số trang đơn vị đào tạo ghi 45 câu, hãy xác nhận khi đăng ký.',
  },
  {
    id: 'ccna',
    title: 'CCNA 200-301',
    cert: 'Cisco Certified Network Associate',
    blurb: 'Nền tảng mạng: từ OSI đến định tuyến, dịch vụ IP, bảo mật và tự động hóa.',
    status: 'ready',
    modules: ['m3'],
    accent: 'network',
    blueprint: [
      { name: 'Network Infrastructure and Connectivity', weight: '25%', topics: ['Lỗi cáp, cổng, tín hiệu', 'IPv4, IPv6, chia mạng con', 'Nguyên lý không dây', 'Máy ảo, container', 'Xử lý lỗi kết nối và DHCP'], lessons: ['m3-intro', 'm3-osi', 'm3-phys', 'm3-ip', 'm3-ipv6', 'm3-wlan', 'm3-client', 'm5-virt'] },
      { name: 'Switching and Network Access', weight: '25%', topics: ['Trunk 802.1Q, LACP, SVI', 'Cổng cho thiết bị cuối, PoE', 'CDP, LLDP', 'Rapid PVST+ và các guard'], lessons: ['m3-switch', 'm3-vlan', 'm3-stp', 'm3-edgeport', 'm3-trouble'] },
      { name: 'IP Routing', weight: '20%', topics: ['Đọc bảng định tuyến', 'Tuyến tĩnh IPv4, IPv6', 'OSPFv2, OSPFv3 đơn vùng', 'HSRP, VRRP'], lessons: ['m3-routing', 'm3-ospfv3', 'm3-ospf-adv'] },
      { name: 'Network Services and Security', weight: '20%', topics: ['AAA, SFTP/SCP', 'NAT/PAT, bản ghi DNS', 'IPsec VPN', 'ACL, bảo vệ lớp 2'], lessons: ['m3-services', 'm3-dnsdiag', 'm3-security', 'm3-l2guard', 'm3-devfiles', 'm3-tunnel'] },
      { name: 'AI, and Network Operations and Management', weight: '10%', topics: ['Agentic AI, câu lệnh cho AI', 'Cách quản lý mạng, IaC', 'SNMP, syslog', 'Ansible'], lessons: ['m3-auto', 'm3-ansible', 'm3-ainet', 'm3-ops'] },
    ],
    blueprintSource: 'Theo đề cương chính thức CCNA 200-301 v2.0 của Cisco, thi từ 3/2/2027. Bản 1.1 (sáu miền) thi lần cuối ngày 2/2/2027; bảng cũ vẫn có trong bài Lộ trình CCNA và CCNP.',
    honestNote: 'Để thi CCNA, đọc lý thuyết là chưa đủ: bạn cần thực hành cấu hình và làm đề thử. App có các bài phần CCNA (kèm máy tính mạng con và sơ đồ spine-leaf) cho cả năm miền của bản 2.0. Lab mạng chưa có IPv6 và OSPFv3, và app không chạy Ansible thật, nên hai phần đó phải luyện trên CML hoặc máy lab. App cũng có phòng thực hành lệnh mô phỏng (Ôn tập, Lab mạng, 28 bài, gồm cả lab CCNP). Lab mô phỏng chỉ luyện lệnh; phần cấu hình trên Packet Tracer hoặc CML và đề thử chính thức bạn vẫn phải làm riêng.',
  },
  {
    id: 'ccnp',
    title: 'CCNP Enterprise / Data Center',
    cert: 'Cisco Certified Network Professional',
    blurb: 'Tầng chuyên sâu: kiến trúc, hạ tầng, bảo đảm mạng, bảo mật và tự động hóa. Nhánh Data Center thêm DCCOR.',
    status: 'ready',
    modules: ['m3'],
    accent: 'network',
    blueprint: [
      { name: 'ENCOR 350-401: Architecture', weight: '15%', topics: ['Thiết kế mạng doanh nghiệp', 'Khái niệm SD-WAN và SD-Access', 'Đọc cấu hình QoS'], lessons: ['m3-dcnet', 'm3-sdwan', 'm3-qos'] },
      { name: 'ENCOR: Virtualization', weight: '10%', topics: ['Máy ảo, container', 'VRF, GRE, IPsec tunnel'], lessons: ['m5-virt', 'm3-tunnel'] },
      { name: 'ENCOR: Infrastructure', weight: '30%', topics: ['L2: STP, EtherChannel', 'L3: OSPF, EIGRP, BGP', 'IP services (NTP, NAT, FHRP, multicast)'], lessons: ['m3-stp', 'm3-routing', 'm3-ospf-adv', 'm3-eigrp', 'm3-bgp', 'm3-services', 'm3-multicast', 'm3-qos'] },
      { name: 'ENCOR: Network Assurance', weight: '10%', topics: ['Chẩn đoán, SPAN', 'IP SLA, NetFlow, SNMP, syslog'], lessons: ['m3-assurance', 'm3-ops'] },
      { name: 'ENCOR: Security', weight: '20%', topics: ['Bảo mật thiết bị, ACL', 'AAA, CoPP', 'TrustSec, MACsec'], lessons: ['m3-security'] },
      { name: 'ENCOR: Automation and Artificial Intelligence', weight: '15%', topics: ['Python cơ bản', 'JSON, REST, NETCONF, RESTCONF', 'Ansible, Terraform (khái niệm)'], lessons: ['m3-auto', 'm3-python', 'm3-ansible', 'm3-ainet'] },
      { name: 'DCCOR 350-601: Network', weight: '25%', topics: ['VXLAN EVPN', 'vPC', 'Fabric, ACI'], lessons: ['m3-dcnet', 'm3-stp', 'm3-vxlan', 'm3-aci'] },
      { name: 'DCCOR: Compute', weight: '25%', topics: ['UCS', 'Ảo hóa'], lessons: ['m3-ucs', 'm5-virt', 'm5-server'] },
      { name: 'DCCOR: Storage Network', weight: '20%', topics: ['Fibre Channel, FCoE', 'Zoning, VSAN'], lessons: ['m3-storagenet', 'm5-storage'] },
      { name: 'DCCOR: Automation', weight: '15%', topics: ['API, công cụ tự động hóa'], lessons: ['m3-auto', 'm3-python'] },
      { name: 'DCCOR: Security', weight: '15%', topics: ['Bảo mật data center'], lessons: ['m3-security', 'm3-aci'] },
    ],
    blueprintSource: 'Phần ENCOR theo đề cương chính thức 350-401 v1.2 của Cisco (từ 19/3/2026, đã bỏ wireless). Phần DCCOR 350-601 là bản 1.1; tỷ trọng chưa đối chiếu được với tệp gốc, cần xem lại trên trang Cisco. Chứng chỉ CCNP còn cần một kỳ thi chuyên đề (concentration) ngoài kỳ thi core.',
    honestNote: 'CCNP rộng và sâu hơn CCNA rất nhiều, cần lab nhiều. Mục tiêu thực tế: làm CCNA trước. App có bài cho từng miền ENCOR (OSPF nhiều vùng, EIGRP, multicast, QoS, VRF-GRE-IPsec, SD-WAN và SD-Access, giám sát, Python) và DCCOR (VXLAN EVPN, ACI, UCS, mạng lưu trữ). Đây là bài khái niệm để hiểu và trả lời phỏng vấn; để thi cần lab cấu hình thật và đề cương Cisco hiện hành.',
  },
  {
    id: 'noc',
    title: 'Vận hành NOC',
    cert: 'Kỹ năng nghề, không phải chứng chỉ',
    blurb: 'Giám sát, quản lý sự cố, escalation, bàn giao ca. Phần trực tiếp cho thực tập và phỏng vấn.',
    status: 'ready',
    modules: ['m4'],
    accent: 'cooling',
    blueprint: [
      { name: 'Vai trò, ca trực, giám sát', topics: ['NOC, SOC, CERT, các bậc hỗ trợ', 'BMS, EPMS, DCIM, NMS, SNMP, Modbus, BACnet', 'Cảnh báo và chống mệt mỏi vì cảnh báo'], module: 'm4' },
      { name: 'Quản lý sự cố và escalation', topics: ['Vòng đời sự cố, P1-P4, bridge', 'Cây gọi, chuyển bậc, thông báo'], module: 'm4' },
      { name: 'Quản lý thay đổi và rủi ro', topics: ['Thay đổi chuẩn, thông thường, khẩn cấp, CAB, MOP', 'Sổ rủi ro, SPOF, FMEA, BIA, RTO, RPO, DR'], module: 'm4' },
      { name: 'Bàn giao, tài liệu, RCA, SLA', topics: ['Bàn giao ca', 'SOP, MOP, EOP, runbook, KB', 'RCA và postmortem', 'SLA, MTTR, MTBF'], module: 'm4' },
      { name: 'Công suất, an ninh, an toàn', topics: ['Công suất, CMDB, vòng đời', 'Ra vào, smart hands, giấy phép làm việc', 'Phát hiện và chữa cháy, EPO'], module: 'm4', lessons: ['m4-capacity', 'm4-access', 'm4-fire', 'm4-fire-water'] },
      { name: 'Thực hành và nghề nghiệp', topics: ['Tám kịch bản xử lý', 'Giao tiếp, tiếng Anh', 'Lộ trình 90 ngày, chứng chỉ, sang SOC/CERT'], module: 'm4' },
    ],
    blueprintSource: 'Đây là khung năng lực tổng hợp, không phải chứng chỉ. Tham chiếu: ITIL 4, ISO/IEC 20000-1, ISO 31000, ISO 22301.',
    honestNote: 'Có 16 bài trong mô-đun này, cộng hai bài phòng cháy chữa cháy nằm ở mô-đun Tổng quan. Quy trình thật (tên mức ưu tiên, thời gian SLA, mẫu biểu, công cụ) khác nhau ở từng nơi: hãy hỏi tài liệu nội bộ của công ty và coi bài học là khung để hiểu.',
  },
  {
    id: 'soc1',
    title: 'SOC Tier 1: triage và vận hành cảnh báo',
    cert: 'Kỹ năng nghề; nền cho Security+, Blue Team Level 1, Splunk Core, SC-200',
    blurb: 'Từ NOC sang giám sát an ninh: đọc nhật ký, dùng SIEM, triage cảnh báo, xử lý email lừa đảo và chuyển giao sự cố cho Tier 2.',
    status: 'ready',
    modules: ['m8'],
    accent: 'primary',
    blueprint: [
      { name: 'Nền tảng và công cụ', topics: ['Vai trò SOC, CIA, rủi ro', 'Kill Chain, MITRE ATT&CK, Pyramid of Pain', 'Nhật ký Windows, Linux, mạng, SIEM'], module: 'm8', lessons: ['m8-soc-role', 'm8-fundamentals', 'm8-frameworks', 'm8-logs', 'm8-siem'] },
      { name: 'Triage và các nguồn tín hiệu', topics: ['Quy trình triage, bốn kết luận, ghi chép', 'Phân tích mạng, endpoint và EDR', 'Email lừa đảo, threat intelligence', 'Chuyển giao sự cố cho Tier 2'], module: 'm8', lessons: ['m8-triage', 'm8-network', 'm8-endpoint', 'm8-email', 'm8-intel', 'm8-handoff'] },
    ],
    blueprintSource: 'Khung năng lực tổng hợp từ công việc SOC Tier 1 phổ biến và các khung công khai (NIST SP 800-61, MITRE ATT&CK, Cyber Kill Chain), không phải đề cương của một chứng chỉ. Chứng chỉ nêu ở đây có đề cương riêng, cần đối chiếu với tổ chức cấp chứng chỉ.',
    honestNote: 'Có 11 bài. App dạy khái niệm, cách đọc nhật ký, quy trình và tư duy triage; nó không thay cho thực hành trên SIEM và EDR thật. Hãy dựng phòng lab (Wazuh hoặc Security Onion, Sysmon) và luyện trên các nền tảng blue team. Quy trình, mức ưu tiên và công cụ thật khác nhau ở từng SOC.',
  },
  {
    id: 'soc2',
    title: 'SOC Tier 2: điều tra và ứng phó sự cố',
    cert: 'Kỹ năng nghề; nền cho CySA+, GCIH, GCFA (chi phí cao)',
    blurb: 'Bước sau Tier 1: điều tra sự cố, Active Directory, mã độc, pháp y, ngăn chặn và khôi phục, kỹ thuật phát hiện, cùng phần an ninh riêng của data center.',
    status: 'ready',
    modules: ['m9'],
    accent: 'primary',
    blueprint: [
      { name: 'Điều tra', topics: ['Tư duy giả thuyết, pivot, dòng thời gian', 'Phạm vi và bệnh nhân số không', 'Windows, Active Directory, thông tin xác thực'], module: 'm9', lessons: ['m9-t2-role', 'm9-investigation', 'm9-windows-ad'] },
      { name: 'Mã độc, pháp y, ứng phó', topics: ['Phân tích mã độc cơ bản, YARA', 'Pháp y triage, chuỗi bảo quản', 'Ngăn chặn, diệt trừ, khôi phục, playbook'], module: 'm9', lessons: ['m9-malware', 'm9-forensics', 'm9-contain'] },
      { name: 'Nâng cao và đặc thù data center', topics: ['Kỹ thuật phát hiện, Sigma, săn mối đe dọa, SOAR', 'BMC, OT, nhiều khách thuê, vật lý gặp số', 'Chỉ số, báo cáo, nghĩa vụ thông báo'], module: 'm9', lessons: ['m9-detection', 'm9-dc-security', 'm9-metrics'] },
      { name: 'Lộ trình nghề', topics: ['Kế hoạch ba giai đoạn, chứng chỉ, phòng lab', 'Câu hỏi phỏng vấn Tier 1 và Tier 2'], module: 'm9', lessons: ['m9-career', 'm4-career'] },
    ],
    blueprintSource: 'Khung năng lực tổng hợp từ công việc SOC Tier 2 phổ biến và các khung công khai (NIST SP 800-61, MITRE ATT&CK), không phải đề cương của một chứng chỉ. Nên học Tier 1 trước.',
    honestNote: 'Có 10 bài. App dạy khái niệm và phương pháp điều tra; để thành thạo cần thực hành trên dữ liệu thật hoặc phòng lab (Atomic Red Team, bộ dữ liệu công khai, nền tảng blue team). Phần liên quan luật thông báo, phiên bản chuẩn (ATT&CK, NIST) và mã đề chứng chỉ đều cần đối chiếu nguồn hiện hành.',
  },
  {
    id: 'cert',
    title: 'Chuyên gia CERT: ứng phó và điều phối sự cố',
    cert: 'Kỹ năng nghề; nền cho GCIH, TRANSITS I, hoạt động trong FIRST',
    blurb: 'Bước sau SOC Tier 2: dựng và vận hành đội ứng phó, chỉ huy sự cố lớn, điều phối với bên ngoài, lỗ hổng, pháp y diện rộng, khủng hoảng, diễn tập, và phần riêng của data center.',
    status: 'ready',
    modules: ['m10', 'm11'],
    accent: 'primary',
    blueprint: [
      { name: 'Đội CERT và khung pháp lý', topics: ['CERT, CSIRT, PSIRT, constituency, thẩm quyền', 'Khung dịch vụ FIRST, RFC 2350, SIM3', 'Luật An ninh mạng 2025, Nghị định 331 và 333/2026'], module: 'm10', lessons: ['m10-what', 'm10-services', 'm10-build', 'm10-law'] },
      { name: 'Vận hành sự cố', topics: ['NIST SP 800-61r3, chỉ huy sự cố, nhật ký quyết định', 'Tiếp nhận, TLP 2.0, điều phối', 'Khủng hoảng, ransomware, truyền thông', 'Diễn tập'], module: 'm10', lessons: ['m10-lifecycle', 'm10-coordination', 'm10-crisis', 'm10-exercise'] },
      { name: 'Kỹ thuật chuyên sâu', topics: ['Tình báo mối đe dọa, STIX, MISP', 'CVSS 4.0, EPSS, KEV, SSVC, công bố có phối hợp', 'Pháp y diện rộng, phân tích mã độc'], module: 'm10', lessons: ['m10-intel', 'm10-vuln', 'm10-dfir', 'm10-malware'] },
      { name: 'Đặc thù data center và nghề', topics: ['BMC, BMS, khách thuê, bằng chứng vật lý', 'Năm chặng nghề, chứng chỉ, phòng lab'], module: 'm10', lessons: ['m10-dc', 'm10-career'] },
      { name: 'Công cụ, thiết bị, thu thập', topics: ['Velociraptor, Hayabusa, Plaso, Timesketch, MISP, IRIS', 'Write blocker, TAP, túi ứng cứu', 'Lệnh thu trên Windows, Linux, ESXi, biên bản vật chứng'], module: 'm11', lessons: ['m11-toolkit', 'm11-hardware', 'm11-collect'] },
      { name: 'Phân tích bằng chứng', topics: ['Windows, Active Directory, bộ nhớ', 'Zeek, beacon, tuồn dữ liệu', 'Linux, web shell, ESXi', 'Token, OAuth, hộp thư', 'BMC, BMS, thiết bị biên'], module: 'm11', lessons: ['m11-windows', 'm11-memory', 'm11-network', 'm11-linux', 'm11-identity', 'm11-infra', 'm11-analysis'] },
      { name: 'Playbook và báo cáo', topics: ['Ransomware và giành lại AD', 'Web shell, thiết bị biên', 'Lừa chuyển tiền, rò rỉ dữ liệu', 'DDoS', 'Hạ tầng data center', 'Sitrep, báo cáo, chỉ dấu'], module: 'm11', lessons: ['m11-pb-ransom', 'm11-pb-edge', 'm11-pb-bec', 'm11-pb-ddos', 'm11-pb-dc', 'm11-report'] },
    ],
    blueprintSource: 'Khung năng lực tổng hợp từ tài liệu công khai: FIRST CSIRT Services Framework v2.1, RFC 2350, SIM3, NIST SP 800-61r3, CERT/CC (SSVC, CVD) và văn bản pháp luật Việt Nam. Không phải đề cương của một chứng chỉ.',
    honestNote: 'Có 30 bài, bốn công cụ tương tác, ba kịch bản diễn tập và phòng điều tra bốn vụ tại mục Thực hành. Nhật ký trong các vụ là dựng lại, không phải dữ liệu thật. Nên học SOC Tier 1 và Tier 2 trước. App cho bạn khung, từ vựng và cách quyết định; trở thành chuyên gia cần nhiều sự cố thật, phòng lab và người hướng dẫn. Phần pháp lý cần pháp chế xác nhận trước khi dùng.',
  },
  {
    id: 'dien-nha',
    title: 'Điện dân dụng: nghề tay trái',
    cert: 'Kỹ năng nghề; nền cho chứng chỉ sơ cấp điện dân dụng',
    blurb: 'Sửa và lắp điện trong nhà: an toàn, đo, đấu công tắc và thiết bị, chọn dây, tìm lỗi, nhận việc.',
    status: 'ready',
    modules: ['m1h'],
    accent: 'power',
    blueprint: [
      { name: 'An toàn và đo lường', topics: ['Cắt, khóa, thử không còn điện', 'Sơ cứu', 'Đồng hồ vạn năng, ampe kìm'], module: 'm1h', lessons: ['m1h-start', 'm1h-safety', 'm1h-tools'] },
      { name: 'Vật liệu, tủ điện, chọn dây', topics: ['Dây và mối nối', 'MCB, RCCB, RCBO', 'Tính tải và sụt áp'], module: 'm1h', lessons: ['m1h-join', 'm1h-panel', 'm1h-size'] },
      { name: 'Lắp đặt', topics: ['Công tắc, đèn, ổ cắm', 'Bình nóng lạnh, bếp, máy bơm', 'Nối đất, đi dây'], module: 'm1h', lessons: ['m1h-switch', 'm1h-socket', 'm1h-earth', 'm1h-conduit'] },
      { name: 'Điều khiển, sửa chữa, nhận việc', topics: ['Khởi động từ', 'Tìm lỗi', 'Báo giá và bàn giao'], module: 'm1h', lessons: ['m1h-motor', 'm1h-fault', 'm1h-job'] },
    ],
    blueprintSource: 'Khung năng lực tổng hợp từ công việc thợ điện dân dụng phổ biến, không phải chương trình đào tạo chính thức. Quy chuẩn tham chiếu: QCVN 12:2014/BXD, TCVN 9206, TCVN 7447 (cần đối chiếu bản hiện hành).',
    honestNote: 'Có 13 bài và các mô phỏng. App giúp hiểu nguyên lý và luyện tìm lỗi; tay nghề phải học trên bảng thật và đi phụ thợ. Số liệu chọn dây là để học, làm cho khách phải tra catalogue và quy chuẩn hiện hành.',
  },
];
