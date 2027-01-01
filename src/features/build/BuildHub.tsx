import { Link } from 'react-router-dom';
import { CASES } from '../../content/cases-b.ts';
import { caseDone } from '../../lib/caseLab.ts';
import type { CaseState } from '../../lib/caseLab.ts';
import { JOBS } from '../../content/installJobs.ts';
import { DC_MISSIONS, dcDone } from '../../lib/dcBuilder.ts';
import type { DcState } from '../../lib/dcBuilder.ts';
import { MISSIONS, missionDone } from '../../lib/rackLab.ts';
import type { RackState } from '../../lib/rackLab.ts';
import { NET_MISSIONS, missionSolved } from '../../content/net-missions.ts';
import type { NetState } from '../../lib/net/model.ts';
import { useProgress } from '../../lib/progress.ts';
import base from './Build.module.css';
import styles from './BuildHub.module.css';

export function BuildHub() {
  const saves = useProgress((s) => s.saves);
  const rackAll = MISSIONS.filter((m) => m.need.length > 0);
  const rackOk = rackAll.filter((m) => { const d = saves[`rack:${m.id}`]?.data as RackState | undefined; return d && missionDone(d, m); }).length;
  const dcAll = DC_MISSIONS.filter((m) => m.racks > 0);
  const dcOk = dcAll.filter((m) => { const d = saves[`dc:${m.id}`]?.data as DcState | undefined; return d && dcDone(d, m); }).length;
  const netOk = NET_MISSIONS.filter((m) => { const d = saves[`net:${m.id}`]?.data as NetState | undefined; return d && missionSolved(d, m); }).length;
  const jobOk = JOBS.filter((j) => saves[`install:${j.id}`]).length;
  const caseOk = CASES.filter((c) => { const d = saves[`case:${c.id}`]?.data as CaseState | undefined; return d && caseDone(c, d); }).length;
  return (
    <main className={`${base.page} ${styles.page}`}>
      <header className={base.head}>
        <h1>Thực hành</h1>
        <p className={base.lede}>Ba xưởng dựng hạ tầng từ nhỏ tới lớn, một bàn nối mạng, và một phòng điều tra sự cố an ninh. Mọi thứ tự lưu, làm dở quay lại được.</p>
      </header>
      <Link to="/thuc-hanh/lap-may-chu" className={`panel ${styles.shop}`}>
        <svg viewBox="0 0 160 110" aria-hidden="true">
          <path d="M70 8V102M150 8V102" className={styles.post} />
          {[0, 1, 2, 3, 4, 5].flatMap((u) => [5, 11, 15].map((d) => <rect key={`${u}-${d}`} x="67.5" y={6 + u * 16 + d - 4} width="5" height="4" className={styles.hole} />))}
          <path d="M150 62H14" className={styles.rail} /><rect x="14" y="40" width="74" height="20" rx="2" className={styles.dev} /><path d="M100 50h24m-7-6 7 6-7 6" className={styles.move} />
        </svg>
        <div><h2>Lắp một thiết bị</h2><p>Chọn đúng lỗ trên trụ, đúng người nâng, đúng thứ tự đưa vào ray, đấu cáp, đóng điện, ghi hồ sơ.</p><span className="chip">{jobOk}/{JOBS.length} phiếu việc đã làm</span></div>
      </Link>
      <Link to="/thuc-hanh/lap-rack" className={`panel ${styles.shop}`}>
        <svg viewBox="0 0 160 110" aria-hidden="true">
          <rect x="48" y="4" width="64" height="102" rx="3" className={styles.frame} />
          {[10, 18, 32, 42, 52].map((y) => <rect key={y} x="54" y={y} width="52" height="6.5" rx="1" className={styles.dev} />)}<rect x="54" y="72" width="52" height="28" rx="1.5" className={styles.dev} />
          <path d="M40 8v94M54 45h-14M54 55h-14M54 86h-14" className={styles.a} /><path d="M120 8v94M106 45h14M106 55h14M106 86h14" className={styles.b} />
        </svg>
        <div><h2>Dựng tủ rack</h2><p>Xếp 42U, đấu điện A/B và mạng đôi, kiểm tra tải trọng, nhiệt, pha, rồi cắt thử một nhánh.</p><span className="chip">{rackOk}/{rackAll.length} đề đã đạt</span></div>
      </Link>
      <Link to="/thuc-hanh/xay-dc" className={`panel ${styles.shop}`}>
        <svg viewBox="0 0 160 110" aria-hidden="true">
          <rect x="6" y="6" width="148" height="98" rx="3" className={styles.frame} />
          <rect x="24" y="36" width="96" height="16" className={styles.cold} /><rect x="24" y="70" width="96" height="14" className={styles.hot} />
          {Array.from({ length: 8 }, (_, i) => <g key={i}><rect x={24 + i * 12} y="18" width="11" height="18" className={styles.dev} /><rect x={24 + i * 12} y="52" width="11" height="18" className={styles.dev} /></g>)}
          <rect x="134" y="16" width="14" height="30" className={styles.crah} /><rect x="134" y="54" width="14" height="30" className={styles.crah} />
        </svg>
        <div><h2>Xây data center</h2><p>Xếp mặt bằng, chọn chuỗi điện, lạnh, mạng, rồi phá từng thứ xem dịch vụ còn sống không.</p><span className="chip">{dcOk}/{dcAll.length} đề đã đạt</span></div>
      </Link>
      <Link to="/thuc-hanh/ban-mang" className={`panel ${styles.shop}`}>
        <svg viewBox="0 0 160 110" aria-hidden="true">
          <path d="M80 24L40 58M80 24l40 34M40 58h80M40 58L20 92M120 58l20 34" className={styles.rail} />
          <ellipse cx="80" cy="22" rx="20" ry="10" className={styles.frame} /><rect x="20" y="50" width="40" height="16" rx="2" className={styles.frame} /><rect x="100" y="50" width="40" height="16" rx="2" className={styles.frame} />
          <rect x="8" y="84" width="24" height="16" rx="2" className={styles.frame} /><rect x="128" y="84" width="24" height="16" rx="2" className={styles.frame} />
          <rect x="53" y="34" width="16" height="11" rx="1.5" className={styles.pkt} /><path d="M53 34l8 6 8-6" className={styles.pktFlap} />
        </svg>
        <div><h2>Bàn nối mạng</h2><p>Nối router, switch và máy bằng dây, gõ lệnh trên từng thiết bị, rồi theo một gói tin qua từng chặng để thấy nó mất ở đâu.</p><span className="chip">{netOk}/{NET_MISSIONS.length} bài đã đạt</span></div>
      </Link>
      <Link to="/thuc-hanh/dieu-tra" className={`panel ${styles.shop}`}>
        <svg viewBox="0 0 160 110" aria-hidden="true">
          <rect x="6" y="8" width="104" height="94" rx="3" className={styles.frame} />
          {[18, 30, 42, 54, 66, 78, 90].map((y, i) => <path key={y} d={`M16 ${y}H${[84, 98, 72, 96, 80, 98, 66][i]}`} className={i === 2 || i === 5 ? styles.rail : styles.post} />)}
          <circle cx="116" cy="58" r="22" className={styles.frame} /><path d="M132 74l18 20" className={styles.rail} />
        </svg>
        <div><h2>Phòng điều tra</h2><p>Bốn vụ với nhật ký từ nhiều nguồn: web shell, lừa đảo chuyển tiền, chiếm BMC và BMS, ransomware. Tự lọc, dựng dòng thời gian, quyết định, viết báo cáo.</p><span className="chip">{caseOk}/{CASES.length} vụ đã khép hồ sơ</span></div>
      </Link>
      <p className={base.soft}>Ba xưởng dạy trình tự và cách suy luận. Khi làm thật, hướng dẫn của hãng, quy định an toàn của đơn vị và người hướng dẫn tại chỗ luôn được ưu tiên.</p>
    </main>
  );
}
