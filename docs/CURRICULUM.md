# CURRICULUM - Bản đồ kiến thức

Quy ước: mỗi mục là một "bài" (lesson). Cờ: 🔌 điện · ❄️ lạnh · 🌐 mạng · 🏢 chung · 🛡️ an toàn · 🧑‍💻 vận hành.
Mỗi bài dùng mẫu trong `CONTENT_GUIDE.md`. Thứ tự dưới đây là thứ tự học đề xuất.

Chuẩn và chứng chỉ chính để đối chiếu: Uptime Institute Tier, ANSI/TIA-942, ISO/IEC 22237 (EN 50600), ASHRAE TC 9.9, NFPA 75/76/2001, ITIL, CDCP và CDFOM (EPI), Cisco CCNA/CCNP.

---

## Mô-đun 0 - Tổng quan Data Center 🏢
- 0.1 Data center là gì, vì sao tồn tại, đơn vị cốt lõi (kW, rack, U)
- 0.2 Các loại DC: enterprise, colocation, hyperscale, edge, modular/container
- 0.3 **Ba trụ cột Điện - Lạnh - Mạng** và cách chúng phụ thuộc nhau (mất một trụ thì sao)
- 0.4 Bố cục tòa nhà: phòng nào ở đâu, vì sao (white space vs grey space)
- 0.5 Tier I-IV (Uptime) và Rated 1-4 (TIA-942): khác nhau thế nào, availability % → thời gian ngừng/năm
- 0.6 Khái niệm dự phòng: N, N+1, 2N, 2N+1; SPOF; concurrent maintainability; fault tolerance
- 0.7 Hiệu quả năng lượng: PUE, DCiE, WUE, CUE; cách tính, giá trị tốt
- 0.8 Chọn địa điểm và rủi ro (thiên tai, lưới điện, nước, kết nối)
- 0.9 Vòng đời: thiết kế → xây → commissioning (L1-L5) → vận hành → nâng cấp → hủy
- 0.10 Thuật ngữ cơ bản và cách đọc tên thiết bị/nhãn

## Mô-đun 1 - ĐIỆN 🔌
- 1.1 Nguồn điện lưới: trung thế/hạ thế, trạm biến áp, 2 nguồn lưới độc lập
- 1.2 Cơ bản điện: V, A, W, VA, kW vs kVA, hệ số công suất, 1 pha vs 3 pha, tải cân bằng
- 1.3 Tủ phân phối trung/hạ thế (MV/LV switchgear), máy biến áp, máy cắt, cầu dao, rơ-le bảo vệ
- 1.4 **Máy phát điện** (diesel): thành phần, nhiên liệu và thời gian chạy, khởi động, tải thử (load bank), bảo dưỡng
- 1.5 **ATS / STS**: chuyển nguồn tự động, thời gian chuyển, khác nhau giữa ATS và STS
- 1.6 **UPS**: online double-conversion vs line-interactive vs standby; eco mode; bypass (tĩnh/bảo dưỡng); thông số
- 1.7 **Ắc quy**: VRLA vs Li-ion, thời gian dự phòng, nhiệt độ và tuổi thọ, thay thế, rủi ro
- 1.8 Phân phối trong phòng: PDU, RPP, busway, đường A/B, tủ nguồn rack (rack PDU, basic/metered/switched)
- 1.9 Dự phòng điện thực tế: sơ đồ N, N+1, 2N, 2N+1, hệ phân tán, block redundant
- 1.10 Nối đất, đẳng thế (grounding/bonding), chống sét, chống xung (SPD)
- 1.11 Giám sát điện: EPMS, đồng hồ đa năng, SNMP/Modbus, ngưỡng cảnh báo công suất
- 1.12 Quản lý công suất (capacity planning): tải thiết kế vs tải thực, stranded capacity
- 1.13 An toàn điện: LOTO, arc flash, quy trình thao tác (MOP/SOP)
- 1.14 **Kịch bản sự cố điện** (mất lưới, ATS không chuyển, UPS lỗi, quá tải nhánh, mất 1 đường A/B) và xử lý

## Mô-đun 2 - LẠNH ❄️
- 2.1 Vì sao phải làm mát: nhiệt = điện năng tiêu thụ; kW → BTU/h → tấn lạnh (RT)
- 2.2 Luồng khí: hot aisle/cold aisle, containment (nóng/lạnh), sàn nâng, panel che (blanking), rò khí
- 2.3 Thiết bị trong phòng: CRAC vs CRAH, in-row, rear-door heat exchanger, phân phối khí
- 2.4 **Vòng nước lạnh** (chilled water): chiller → bơm → CRAH → quay về; ΔT; lưu lượng
- 2.5 **Chiller**: nguyên lý (chu trình nén hơi), giải nhiệt gió vs giải nhiệt nước; screw, scroll, centrifugal, magnetic-bearing; thông số COP/kW/RT
- 2.6 **Tháp giải nhiệt** (cooling tower) và vòng nước giải nhiệt (condenser water); xử lý nước
- 2.7 Bơm, van, bộ trao đổi nhiệt tấm (PHE), bình giãn nở, bình trữ nhiệt (thermal storage)
- 2.8 Free cooling / economizer: nước và gió; điều kiện áp dụng
- 2.9 Môi trường: ASHRAE A1-A4, nhiệt độ/độ ẩm/điểm sương, ESD, bụi
- 2.10 **Làm mát bằng chất lỏng**: direct-to-chip, immersion, CDU; vì sao AI/GPU thúc đẩy
- 2.11 Giám sát: cảm biến nhiệt/ẩm, BMS, cảnh báo, hot spot, CFD cơ bản
- 2.12 Phát hiện rò nước và rủi ro nước trong phòng máy
- 2.13 Dự phòng làm mát (N+1 chiller/bơm/CRAH), thời gian chịu nhiệt khi mất lạnh (thermal ride-through)
- 2.14 **Kịch bản sự cố lạnh** (chiller trip, mất bơm, CRAH lỗi, nóng cục bộ, rò nước) và xử lý

## Mô-đun 3 - MẠNG 🌐
**Nền (CCNA)**
- 3.1 Mô hình OSI và TCP/IP; đóng gói (encapsulation)
- 3.2 Ethernet, MAC, ARP, switching, VLAN, trunk 802.1Q, STP/RSTP, EtherChannel/LACP
- 3.3 IPv4: địa chỉ, subnet, VLSM, CIDR; IPv6 cơ bản
- 3.4 Định tuyến: static, OSPF, EIGRP; default route; first-hop redundancy (HSRP/VRRP)
- 3.5 Dịch vụ: DHCP, DNS, NAT/PAT, NTP, SNMP, syslog, ACL
- 3.6 Bảo mật mạng cơ bản: port security, DHCP snooping, DAI, AAA, SSH
- 3.7 Wireless và WAN cơ bản (đủ để đọc sơ đồ)

**Mức DC / CCNP**
- 3.8 Kiến trúc DC: 3 tầng cũ vs **spine-leaf (Clos)**; ToR/MoR/EoR
- 3.9 BGP (eBGP/iBGP), ECMP, underlay/overlay
- 3.10 VXLAN, EVPN, multi-tenancy; SDN và automation (khái niệm)
- 3.11 vPC/MLAG, FHRP, mạng quản trị out-of-band (OOB)
- 3.12 Firewall, load balancer, IDS/IPS, phân vùng (zone), DMZ
- 3.13 Lưu trữ qua mạng: SAN (FC), iSCSI, NAS, NVMe-oF (khái niệm)
- 3.14 **Cáp có cấu trúc**: đồng Cat6/6A, quang OM1-OM5/OS2, đầu nối LC/SC/MPO, module SFP/SFP+/QSFP, DAC/AOC; màu và chuẩn
- 3.15 Phòng và vùng kết nối: ER, MDA, HDA, EDA, ZDA; patch panel; quản lý cáp và nhãn
- 3.16 Giám sát mạng: SNMP, NetFlow, ping/traceroute, đọc cảnh báo link down, flapping, CRC
- 3.17 Lộ trình chứng chỉ: CCNA → CCNP Enterprise (ENCOR/ENARSI) và Data Center (DCCOR) - map nội dung
- 3.18 **Kịch bản sự cố mạng** (link down, loop, flapping, BGP down, quá tải, mất uplink nhà mạng) và xử lý

## Mô-đun 4 - Máy chủ, lưu trữ, ảo hóa 🏢
- 4.1 Rack và U, tải trọng, bố trí thiết bị, nhãn
- 4.2 Máy chủ: rack/blade, CPU/RAM/disk, BMC/iDRAC/iLO, nguồn kép, quạt
- 4.3 Lưu trữ: RAID, SAN/NAS, flash vs HDD, snapshot
- 4.4 Ảo hóa và cloud cơ bản: hypervisor, VM, container
- 4.5 Sao lưu 3-2-1, RPO/RTO, DR site, BCP

## Mô-đun 5 - An ninh vật lý và An toàn 🛡️
- 5.1 Kiểm soát ra vào: thẻ, sinh trắc, mantrap, CCTV, nhật ký khách
- 5.2 **Phát hiện cháy**: smoke, VESDA (hút khói sớm), cảnh báo xung (cross-zone)
- 5.3 **Chữa cháy**: khí sạch (FM-200/HFC-227ea, Novec 1230, khí trơ), pre-action sprinkler, bình tay; vì sao không dùng nước thường
- 5.4 EPO (ngắt khẩn), thoát hiểm, an toàn cho người trong phòng khí
- 5.5 Phòng chống rủi ro: rò nước, bụi, ESD, động đất, ngập
- 5.6 An toàn lao động chung: làm việc trên cao, nâng vật nặng, tiếng ồn, giấy phép làm việc (PTW)

## Mô-đun 6 - Vận hành và NOC 🧑‍💻
- 6.1 NOC làm gì, khác SOC và DCIM; vai trò và ca trực
- 6.2 Hệ thống giám sát: BMS, EPMS, DCIM, NMS; đọc dashboard; mức độ cảnh báo
- 6.3 Quản lý sự cố (ITIL): phát hiện → phân loại → ưu tiên (P1-P4) → xử lý → đóng; escalation matrix
- 6.4 Quản lý thay đổi (change), vấn đề (problem), RCA, post-mortem
- 6.5 Tài liệu vận hành: SOP, MOP, EOP, runbook; bàn giao ca (handover)
- 6.6 SLA/SLO, uptime, MTTR/MTBF, báo cáo
- 6.7 Giao tiếp khi sự cố: báo ai, nói gì, ghi gì; điều phối nhà thầu
- 6.8 **Kịch bản tổng hợp** (cascade failure: mất điện → mất lạnh → quá nhiệt → mất mạng)
- 6.9 Đường tiến thân: NOC → SOC/CERT; kỹ năng cần có (chỉ sơ lược)

## Mô-đun 7 - Quản trị và chứng chỉ 🏢
- 7.1 **CDCP**: các chủ đề (nền tảng DC, điện, lạnh, cáp, an toàn, vận hành, dự phòng) → map sang bài
- 7.2 **CDFOM**: các chủ đề (quản lý vận hành, bảo trì, rủi ro, nhân sự, tài chính, vòng đời) → map sang bài
- 7.3 Chuẩn và tiêu chuẩn: Uptime, TIA-942, ISO/IEC 22237, ISO 27001, ISO 20000, ISO 50001
- 7.4 Quản lý bảo trì: PM/CM/PdM, hợp đồng, vendor management
- 7.5 Rủi ro, tuân thủ, kiểm toán; chi phí (CAPEX/OPEX/TCO)
- 7.6 Bền vững (sustainability): PUE/WUE/CUE, năng lượng tái tạo

## Mô-đun 9 - SOC Tier 1 và Tier 2 🛡️ (mô-đun m8 và m9 trong app)
- Tier 1: vai trò SOC và ba bậc; nền an ninh (CIA, rủi ro, các kiểu tấn công, CVE/CVSS); Cyber Kill Chain, MITRE ATT&CK, Pyramid of Pain; nhật ký Windows (4624, 4625, 4688...), Sysmon, Linux; SIEM và ngôn ngữ truy vấn; triage cảnh báo; phân tích mạng (firewall, IDS/IPS, DNS, NetFlow, Wireshark); máy trạm và EDR; email lừa đảo (SPF, DKIM, DMARC); threat intelligence (IOC, TLP); ứng phó sự cố ở mức Tier 1 (NIST SP 800-61).
- Tier 2: điều tra theo giả thuyết, pivot, dòng thời gian, phạm vi; Windows và Active Directory dưới góc nhìn phòng thủ; mã độc cơ bản (tĩnh, động, YARA, ransomware); pháp y triage; ngăn chặn, diệt trừ, khôi phục và playbook; kỹ thuật phát hiện (Sigma), săn mối đe dọa, SOAR; an ninh riêng của data center (BMC, OT, nhiều khách thuê, vật lý gặp số); chỉ số, báo cáo, nghĩa vụ thông báo; lộ trình, chứng chỉ, phòng lab.
- Hai lộ trình `soc1` (Tier 1) và `soc2` (Tier 2) trong app là khung năng lực tổng hợp, không phải đề cương của một chứng chỉ.

## Mô-đun 8 - Luyện tập và phỏng vấn
- 8.1 **Chế độ "Chỉ tay"**: chọn thiết bị/phòng ngẫu nhiên → trả lời 30 giây
- 8.2 Ngân hàng câu hỏi phỏng vấn NOC (theo chủ đề và độ khó), kèm đáp án mẫu
- 8.3 Quiz trắc nghiệm theo mô-đun; thi thử theo chủ đề CDCP/CDFOM
- 8.4 Flashcard lặp lại ngắt quãng
- 8.5 Từ điển thuật ngữ và viết tắt (EN → VI)
- 8.6 Cheat sheet in được: công thức, con số cần nhớ, màu cáp, thứ tự khởi động/tắt

---

## Con số "phải thuộc" (kiểm chứng khi viết bài)
- Tier I/II/III/IV: availability và thời gian ngừng/năm (theo Uptime; ghi rõ nguồn).
- PUE = Tổng điện DC / Điện thiết bị IT.
- 1 RT (ton of refrigeration) ≈ 3,517 kW ≈ 12,000 BTU/h.
- 1 kW ≈ 3,412 BTU/h.
- Dải nhiệt độ đề xuất ASHRAE cho thiết bị IT (đầu vào): 18-27 °C (xác minh phiên bản).
- Công thức điện: P = √3 × V × I × PF (3 pha); kVA vs kW.
- Chuẩn quang: OM3 (aqua), OM4 (aqua/erika), OM5 (lime), OS2 (vàng).
Toàn bộ đều phải đối chiếu nguồn trước khi đưa vào app.

## Mô-đun 10 - CERT: ứng phó và điều phối sự cố an ninh (mô-đun m10 trong app)
Học sau SOC Tier 1 và Tier 2. 14 bài:
- Nền tảng: CERT là gì, dịch vụ theo FIRST, dựng đội (RFC 2350, SIM3), pháp lý Việt Nam 2026
- Nghiệp vụ: vòng đời và chỉ huy sự cố, điều phối và TLP, tình báo mối đe dọa, lỗ hổng (CVSS, EPSS, KEV, SSVC, CVD), pháp y diện rộng, mã độc, khủng hoảng và ransomware, diễn tập
- Hướng đi: CERT trong data center, lộ trình nghề

## Mô-đun 11 - CERT thực chiến (mô-đun m11 trong app)
- Công cụ và thiết bị: bộ công cụ theo việc, write blocker, TAP, túi ứng cứu, lệnh thu thập
- Đọc bằng chứng: Windows và AD, bộ nhớ, mạng, Linux và ESXi, danh tính đám mây, BMC, BMS, thiết bị biên
- Phân tích: giả thuyết cạnh tranh, độ tin cậy, khoảng trống
- Playbook: ransomware và giành lại AD, web shell và thiết bị biên, lừa chuyển tiền và rò dữ liệu, DDoS, hạ tầng data center
- Viết: sitrep, báo cáo lãnh đạo, báo cáo kỹ thuật, gói chỉ dấu
