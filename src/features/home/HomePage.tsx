import { Link } from 'react-router-dom';
import { LESSONS, PATHS, QUESTIONS, DEVICES } from '../../content/index.ts';
import { useProgress, streak } from '../../lib/progress.ts';
import { isDue } from '../../lib/srs.ts';
import styles from './HomePage.module.css';

const STATUS: Record<string, string> = { ready: 'Có bài học', building: 'Đang dựng', planned: 'Sắp có' };

export function HomePage() {
  const lessonsDone = useProgress((s) => s.lessonsDone);
  const studyDays = useProgress((s) => s.studyDays);
  const due = useProgress((s) => QUESTIONS.filter((q) => isDue(s.cards[q.id], Date.now())).length);
  const done = LESSONS.filter((l) => lessonsDone[l.id]).length;
  const next = LESSONS.find((l) => !lessonsDone[l.id]) ?? LESSONS[0];
  const started = done > 0;

  return (
    <main className={styles.page}>
      <section className={styles.hero}>
        <div className={styles.heroText}>
          <p className={styles.badge}>Học để trả lời được mọi câu hỏi trong phòng máy</p>
          <h1>Học data center bằng bản vẽ, mô phỏng và câu hỏi thật.</h1>
          <p className={styles.lede}>
            Từ điện, lạnh, mạng đến vận hành NOC. Mỗi thiết bị có sơ đồ bấm được, mỗi bài có kiểm tra, mỗi chủ đề có câu hỏi phỏng vấn.
          </p>
          <div className={styles.cta}>
            <Link to={`/hoc/${next.id}`} className="btn">{started ? 'Tiếp tục học' : 'Bắt đầu học'}</Link>
            <Link to="/toa-nha" className="btn btn-ghost">Xem tòa nhà</Link>
          </div>
          <p className={styles.next}>{started ? 'Bài tiếp theo' : 'Bài đầu tiên'}: <Link to={`/hoc/${next.id}`}>{next.title.split(':')[0]}</Link> ({next.minutes} phút)</p>
        </div>
        <div className={`panel ${styles.today}`}>
          <h2>Hôm nay</h2>
          <dl>
            <div><dt>Bài đã học</dt><dd>{done}<span>/{LESSONS.length}</span></dd></div>
            <div><dt>Thẻ đến hạn ôn</dt><dd>{due}</dd></div>
            <div><dt>Ngày học liên tiếp</dt><dd>{streak(studyDays)}</dd></div>
          </dl>
          <Link to="/on-tap" className="btn btn-ghost">Vào Ôn tập</Link>
        </div>
      </section>

      <section aria-labelledby="paths-h">
        <div className={styles.sectionHead}>
          <h2 id="paths-h">Lộ trình</h2>
          <p>Chọn mục tiêu. Mỗi lộ trình ghi rõ phần đã có và phần chưa có.</p>
        </div>
        <ul className={styles.paths}>
          {PATHS.map((p) => {
            const lessons = LESSONS.filter((l) => p.modules.includes(l.module));
            const d = lessons.filter((l) => lessonsDone[l.id]).length;
            return (
              <li key={p.id}>
                <Link to={`/hoc#${p.id}`} className={`panel ${styles.path} ${styles[`path_${p.accent}`]}`}>
                  <span className={`chip ${p.status === 'ready' ? styles.chipReady : ''}`}>{STATUS[p.status]}</span>
                  <h3>{p.title}</h3>
                  <p className={styles.cert}>{p.cert}</p>
                  <p>{p.blurb}</p>
                  {lessons.length > 0 ? (
                    <span className={styles.pathProg}>{d}/{lessons.length} bài đã học</span>
                  ) : (
                    <span className={styles.pathProg}>Chưa có bài học</span>
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

      <section aria-labelledby="ways-h">
        <div className={styles.sectionHead}>
          <h2 id="ways-h">Bốn cách học</h2>
        </div>
        <div className={styles.ways}>
          <Link to="/toa-nha" className={`panel ${styles.way}`}>
            <h3>Đi trong tòa nhà</h3>
            <p>Bản vẽ mặt cắt với ba hệ thống Điện, Lạnh, Mạng. Bấm vào phòng, rồi vào thiết bị.</p>
            <span className="chip">{DEVICES.length} thiết bị có thẻ</span>
          </Link>
          <Link to="/hoc" className={`panel ${styles.way}`}>
            <h3>Đọc bài và tính thử</h3>
            <p>Bài ngắn, có bảng, máy tính và mô phỏng dự phòng bạn thử làm hỏng.</p>
            <span className="chip">{LESSONS.length} bài</span>
          </Link>
          <Link to="/thuc-hanh" className={`panel ${styles.way}`}>
            <h3>Tự tay dựng</h3>
            <p>Lắp thiết bị, đấu cáp tủ rack, xây cả phòng máy rồi phá thử xem gãy ở đâu.</p>
            <span className="chip">3 xưởng, 4 vụ điều tra</span>
          </Link>
          <Link to="/on-tap" className={`panel ${styles.way}`}>
            <h3>Luyện trả lời</h3>
            <p>Thẻ lặp lại ngắt quãng, trắc nghiệm, mô phỏng phỏng vấn, chế độ chỉ tay.</p>
            <span className="chip">{QUESTIONS.length} câu hỏi</span>
          </Link>
        </div>
      </section>
    </main>
  );
}
