import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { LABS } from '../../content/labs.ts';
import { SCENARIOS } from '../../content/scenarios.ts';
import { SHIFTS } from '../../content/tickets.ts';
import { STORMS } from '../../content/storms.ts';
import { QUESTIONS } from '../../content/index.ts';
import { useProgress, streak } from '../../lib/progress.ts';
import { isDue, isMature } from '../../lib/srs.ts';
import styles from './Practice.module.css';

export function PracticeHub() {
  const { cards, studyDays, exportJson, importJson, reset } = useProgress();
  const [msg, setMsg] = useState('');
  const file = useRef<HTMLInputElement>(null);
  const due = useProgress((s) => QUESTIONS.filter((q) => isDue(s.cards[q.id], Date.now())).length);
  const fresh = QUESTIONS.filter((q) => !cards[q.id]).length;
  const mature = QUESTIONS.filter((q) => isMature(cards[q.id])).length;
  const mcq = QUESTIONS.filter((q) => q.kind === 'mcq').length;
  const itv = QUESTIONS.filter((q) => q.kind === 'interview').length;

  const download = () => {
    const blob = new Blob([exportJson()], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'mat-cat-tien-do.json';
    a.click();
    URL.revokeObjectURL(a.href);
  };
  const upload = async (f: File | undefined) => {
    if (!f) return;
    setMsg(importJson(await f.text()) ? 'Đã nhập tiến độ.' : 'Tệp không hợp lệ. Cần đúng tệp đã xuất từ app này.');
  };

  return (
    <main className={styles.page}>
      <header>
        <h1>Ôn tập</h1>
        <p className={styles.lede}>Kiến thức chỉ ở lại khi bạn lôi nó ra khỏi đầu mình. Chọn một cách luyện.</p>
      </header>

      <div className={styles.stats}>
        <div className={`panel ${styles.stat}`}><span className={styles.statNum}>{due}</span><span className={styles.statLabel}>thẻ đến hạn ôn</span></div>
        <div className={`panel ${styles.stat}`}><span className={styles.statNum}>{fresh}</span><span className={styles.statLabel}>câu chưa học</span></div>
        <div className={`panel ${styles.stat}`}><span className={styles.statNum}>{mature}</span><span className={styles.statLabel}>câu đã thuộc vững</span></div>
        <div className={`panel ${styles.stat}`}><span className={styles.statNum}>{streak(studyDays)}</span><span className={styles.statLabel}>ngày học liên tiếp</span></div>
      </div>

      <div className={styles.modes}>
        <Link to="/on-tap/the" className={`panel ${styles.mode}`}>
          <h2>Thẻ ghi nhớ</h2>
          <p>Lặp lại ngắt quãng: câu bạn quên sẽ quay lại sớm, câu bạn nhớ sẽ quay lại thưa dần.</p>
          <span className={`chip ${styles.modeMeta}`}>{due} đến hạn · {Math.min(fresh, 10)} mới hôm nay</span>
        </Link>
        <Link to="/on-tap/quiz" className={`panel ${styles.mode}`}>
          <h2>Trắc nghiệm</h2>
          <p>Chọn chủ đề và số câu, có giải thích ngay sau mỗi câu.</p>
          <span className={`chip ${styles.modeMeta}`}>{mcq} câu</span>
        </Link>
        <Link to="/on-tap/phong-van" className={`panel ${styles.mode}`}>
          <h2>Mô phỏng phỏng vấn</h2>
          <p>Cả vòng liên tục 10 tới 30 phút có bấm giờ, ghi âm nghe lại, hoặc luyện từng câu. Tự nói, rồi so với đáp án mẫu.</p>
          <span className={`chip ${styles.modeMeta}`}>{itv} câu</span>
        </Link>
        <Link to="/on-tap/ca-truc" className={`panel ${styles.mode}`}>
          <h2>Ca trực mô phỏng</h2>
          <p>Bạn là người trực NOC: đọc màn hình giám sát, chọn hành động, nhận phản hồi như ca trực thật.</p>
          <span className={`chip ${styles.modeMeta}`}>{SCENARIOS.length} kịch bản</span>
        </Link>
        <Link to="/on-tap/bao-canh-bao" className={`panel ${styles.mode}`}>
          <h2>Bão cảnh báo</h2>
          <p>Hàng loạt cảnh báo từ điện, lạnh, mạng và an ninh đổ về cùng lúc. Gom chúng thành sự cố, tìm cái gốc, loại nhiễu, rồi chọn việc làm trước.</p>
          <span className={`chip ${styles.modeMeta}`}>{STORMS.length} bài · {STORMS.reduce((n, s) => n + s.alerts.length, 0)} cảnh báo</span>
        </Link>
        <Link to="/on-tap/ticket" className={`panel ${styles.mode}`}>
          <h2>Hàng đợi ticket</h2>
          <p>Nhiều ticket đến cùng lúc, đồng hồ ca chạy. Phân loại P1-P4, chọn người nhận và việc đầu tiên, và học xếp thứ tự: P1 phải lên trước.</p>
          <span className={`chip ${styles.modeMeta}`}>{SHIFTS.length} ca · {SHIFTS.reduce((n, s) => n + s.tickets.length, 0)} ticket</span>
        </Link>
        <Link to="/on-tap/lab-mang" className={`panel ${styles.mode}`}>
          <h2>Lab mạng mô phỏng</h2>
          <p>Gõ lệnh CLI kiểu Cisco IOS: VLAN, STP, HSRP, NAT, DHCP, OSPF, EIGRP, BGP, VRF, GRE, ACL, xử lý sự cố. Có nhiệm vụ tự kiểm tra.</p>
          <span className={`chip ${styles.modeMeta}`}>{LABS.length} bài lab</span>
        </Link>
        <Link to="/chi-tay" className={`panel ${styles.mode}`}>
          <h2>Chỉ tay</h2>
          <p>Giám đốc chỉ vào một chi tiết của thiết bị. Bạn có nói được nó là gì và làm gì không?</p>
          <span className={`chip ${styles.modeMeta}`}>Từ các thẻ thiết bị</span>
        </Link>
      </div>

      <div className={styles.data}>
        <span>Tiến độ lưu trong trình duyệt này.</span>
        <button type="button" className="btn btn-ghost" onClick={download}>Xuất tiến độ</button>
        <button type="button" className="btn btn-ghost" onClick={() => file.current?.click()}>Nhập tiến độ</button>
        <input ref={file} type="file" accept="application/json" hidden onChange={(e) => { void upload(e.target.files?.[0]); e.target.value = ''; }} />
        <button type="button" className="btn btn-ghost" onClick={() => { if (window.confirm('Xóa toàn bộ tiến độ học trong trình duyệt này?')) { reset(); setMsg('Đã xóa tiến độ.'); } }}>Xóa tiến độ</button>
        {msg && <span role="status">{msg}</span>}
      </div>
    </main>
  );
}
