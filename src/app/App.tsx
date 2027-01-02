import { Suspense, lazy, useEffect, useState } from 'react';
import { HashRouter, NavLink, Route, Routes, Link, useLocation } from 'react-router-dom';
import { useProgress } from '../lib/progress.ts';
import { isDue } from '../lib/srs.ts';
import { useSync } from '../lib/sync.ts';
import { useAi } from '../lib/ai.ts';

const HomePage = lazy(() => import('../features/home/HomePage.tsx').then((m) => ({ default: m.HomePage })));
const ChatDock = lazy(() => import('../features/chat/ChatDock.tsx').then((m) => ({ default: m.ChatDock })));
const SearchPalette = lazy(() => import('./SearchPalette.tsx').then((m) => ({ default: m.SearchPalette })));

/* Các trang nặng tải khi cần, để trang đầu mở nhanh. */
const BuildingMap = lazy(() => import('../features/building-map/BuildingMap.tsx').then((m) => ({ default: m.BuildingMap })));
const RoomPage = lazy(() => import('../features/room/RoomPage.tsx').then((m) => ({ default: m.RoomPage })));
const DevicePage = lazy(() => import('../features/device-card/DevicePage.tsx').then((m) => ({ default: m.DevicePage })));
const LearnPage = lazy(() => import('../features/learn/LearnPage.tsx').then((m) => ({ default: m.LearnPage })));
const LessonPage = lazy(() => import('../features/lesson/LessonPage.tsx').then((m) => ({ default: m.LessonPage })));
const ProceduresHub = lazy(() => import('../features/procedures/Procedures.tsx').then((m) => ({ default: m.ProceduresHub })));
const ProcedurePage = lazy(() => import('../features/procedures/Procedures.tsx').then((m) => ({ default: m.ProcedurePage })));
const PracticeHub = lazy(() => import('../features/practice/PracticeHub.tsx').then((m) => ({ default: m.PracticeHub })));
const Flashcards = lazy(() => import('../features/practice/Flashcards.tsx').then((m) => ({ default: m.Flashcards })));
const QuizSession = lazy(() => import('../features/practice/QuizSession.tsx').then((m) => ({ default: m.QuizSession })));
const Interview = lazy(() => import('../features/practice/Interview.tsx').then((m) => ({ default: m.Interview })));
const PointMode = lazy(() => import('../features/practice/PointMode.tsx').then((m) => ({ default: m.PointMode })));
const ShiftSim = lazy(() => import('../features/practice/ShiftSim.tsx').then((m) => ({ default: m.ShiftSim })));
const TicketQueue = lazy(() => import('../features/practice/TicketQueue.tsx').then((m) => ({ default: m.TicketQueue })));
const AlertStorm = lazy(() => import('../features/practice/AlertStorm.tsx').then((m) => ({ default: m.AlertStorm })));
const NetLab = lazy(() => import('../features/practice/NetLab.tsx').then((m) => ({ default: m.NetLab })));
const BuildHub = lazy(() => import('../features/build/BuildHub.tsx').then((m) => ({ default: m.BuildHub })));
const RackLab = lazy(() => import('../features/build/RackLab.tsx').then((m) => ({ default: m.RackLab })));
const InstallLab = lazy(() => import('../features/build/InstallLab.tsx').then((m) => ({ default: m.InstallLab })));
const CaseHub = lazy(() => import('../features/build/CaseLab.tsx').then((m) => ({ default: m.CaseHub })));
const CasePage = lazy(() => import('../features/build/CaseLab.tsx').then((m) => ({ default: m.CasePage })));
const DcBuilder = lazy(() => import('../features/build/DcBuilder.tsx').then((m) => ({ default: m.DcBuilder })));
const NetBoard = lazy(() => import('../features/build/NetBoard.tsx').then((m) => ({ default: m.NetBoard })));
import styles from './App.module.css';

type Theme = 'dark' | 'light';
const THEME_KEY = 'mat-cat-theme';
const systemTheme = (): Theme => (window.matchMedia?.('(prefers-color-scheme: light)').matches ? 'light' : 'dark');
const savedTheme = (): Theme | null => {
  try { const v = localStorage.getItem(THEME_KEY); return v === 'light' || v === 'dark' ? v : null; } catch { return null; }
};

/** Chưa chọn thì theo hệ điều hành (và đổi theo khi hệ điều hành đổi); bấm nút thì nhớ lựa chọn của bạn. */
function useTheme(): [Theme, () => void] {
  const [theme, setTheme] = useState<Theme>(() => savedTheme() ?? systemTheme());
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'light' ? '#e9ebf2' : '#070b1c');
  }, [theme]);
  useEffect(() => {
    const mq = window.matchMedia?.('(prefers-color-scheme: light)');
    if (!mq) return;
    const on = () => { if (!savedTheme()) setTheme(mq.matches ? 'light' : 'dark'); };
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);
  const toggle = () => {
    const next: Theme = theme === 'dark' ? 'light' : 'dark';
    const root = document.documentElement;
    root.dataset.themeAnim = '';
    window.setTimeout(() => { delete root.dataset.themeAnim; }, 350);
    try { localStorage.setItem(THEME_KEY, next); } catch { /* bỏ qua */ }
    setTheme(next);
  };
  return [theme, toggle];
}

/** Đổi trang thì cuộn lên đầu; nếu địa chỉ có phần #mục thì mở các khối gập chứa nó và cuộn tới đúng mục đó. */
function ScrollTop() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (!hash) { window.scrollTo({ top: 0, behavior: 'instant' }); return; }
    const id = decodeURIComponent(hash.slice(1));
    let tries = 0;
    let timer = 0;
    const go = () => {
      const el = document.getElementById(id);
      if (!el) { if (tries++ < 20) timer = window.setTimeout(go, 50); return; }
      for (let p: HTMLElement | null = el; p; p = p.parentElement) if (p instanceof HTMLDetailsElement) p.open = true;
      el.scrollIntoView({ block: 'start', behavior: 'instant' });
    };
    timer = window.setTimeout(go, 0);
    return () => window.clearTimeout(timer);
  }, [pathname, hash]);
  return null;
}

function NotFound() {
  return (
    <main className={styles.main}>
      <h1>Không tìm thấy trang này</h1>
      <p className="prose">Đường dẫn không khớp trang nào. <Link to="/">Quay về trang chủ</Link>.</p>
    </main>
  );
}

const ICONS = {
  home: <path d="M3 11.5 12 4l9 7.5M5.5 10v9h13v-9" />,
  building: <path d="M4 20V6l8-3 8 3v14M4 20h16M9 9h2M13 9h2M9 13h2M13 13h2M10 20v-4h4v4" />,
  book: <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21.5zM4 5.5V21M9 8h7" />,
  list: <path d="M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01" />,
  cards: <path d="M7 4h10a2 2 0 0 1 2 2v11H5V6a2 2 0 0 1 2-2zM8 20h8M9 9h6M9 13h4" />,
  build: <path d="M6 3h12v18H6zM6 8h12M6 13h12M9 5.5h.01M9 10.5h.01M9 16h6M9 18.5h6" />,
  search: <><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></>,
};
function Icon({ n, size = 20 }: { n: keyof typeof ICONS; size?: number }) {
  return <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{ICONS[n]}</svg>;
}

const NAV: { to: string; label: string; icon: keyof typeof ICONS; end?: boolean }[] = [
  { to: '/', label: 'Tổng quan', icon: 'home', end: true },
  { to: '/toa-nha', label: 'Tòa nhà', icon: 'building' },
  { to: '/hoc', label: 'Bài học', icon: 'book' },
  { to: '/thuc-hanh', label: 'Thực hành', icon: 'build' },
  { to: '/quy-trinh', label: 'Quy trình', icon: 'list' },
  { to: '/on-tap', label: 'Ôn tập', icon: 'cards' },
];

/** Số thẻ đến hạn. Ngân hàng câu hỏi lớn nên tải sau khi khung trang đã hiện; trước đó chưa hiện số. */
function useDueCount(): number {
  const [ids, setIds] = useState<string[]>([]);
  useEffect(() => {
    let live = true;
    void import('../content/questions/bank.ts').then((m) => { if (live) setIds(m.QUESTIONS.map((q) => q.id)); }).catch(() => { /* chỉ mất con số nhắc */ });
    return () => { live = false; };
  }, []);
  return useProgress((s) => ids.filter((id) => isDue(s.cards[id], Date.now())).length);
}

function Header({ onSearch }: { onSearch: () => void }) {
  const [theme, toggle] = useTheme();
  const aiOn = useAi((s) => s.enabled);
  const setAiOn = useAi((s) => s.setEnabled);
  const due = useDueCount();
  const sync = useSync((s) => s.status);
  const syncText = { connecting: 'Đang kết nối máy chủ lưu tiến độ', saving: 'Đang lưu tiến độ', saved: 'Tiến độ đã lưu vào cơ sở dữ liệu', offline: 'Chưa kết nối máy chủ: tiến độ chỉ lưu trong trình duyệt. Chạy npm run dev để lưu vào cơ sở dữ liệu.' }[sync];
  const cls = ({ isActive }: { isActive: boolean }) => (isActive ? styles.active : '');
  const dueBadge = due > 0 && <span className={styles.badge} aria-label={`${due} thẻ đến hạn`}>{due > 99 ? '99+' : due}</span>;
  const isMac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform);
  return (
    <>
      <a href="#main" className={styles.skip} data-noprint onClick={(e) => { e.preventDefault(); const m = document.querySelector<HTMLElement>('main'); if (m) { m.tabIndex = -1; m.focus(); } }}>Bỏ qua điều hướng</a>
      <header className={styles.header} data-noprint>
        <Link to="/" className={styles.brand} aria-label="Học Data Center, về trang chủ">
          <svg viewBox="0 0 32 32" width="26" height="26" aria-hidden="true">
            <rect width="32" height="32" rx="7" fill="var(--surface-hi)" stroke="var(--line-strong)" />
            <path d="M6 10h20" stroke="var(--power)" strokeWidth="3" strokeLinecap="round" />
            <path d="M6 16h20M6 19h20" stroke="var(--cooling)" strokeWidth="1.8" />
            <path d="M6 24h20" stroke="var(--network)" strokeWidth="3" strokeLinecap="round" strokeDasharray="0.1 5" />
          </svg>
          <span>Học Data Center</span>
        </Link>
        <nav className={styles.nav} aria-label="Chính">
          {NAV.map((n) => (
            <NavLink key={n.to} to={n.to} end={n.end} className={cls}>{n.label}{n.to === '/on-tap' && dueBadge}</NavLink>
          ))}
        </nav>
        <div className={styles.tools}>
          <button type="button" className={styles.search} onClick={onSearch} aria-label="Tìm kiếm (phím tắt Ctrl K)" title="Tìm kiếm">
            <Icon n="search" size={17} />
            <span className={styles.searchText}>Tìm kiếm</span>
            <kbd className={styles.kbd}>{isMac ? '⌘K' : 'Ctrl K'}</kbd>
          </button>
          <span className={`${styles.sync} ${styles[sync]}`} role="status" title={syncText} aria-label={syncText} tabIndex={0}>
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><ellipse cx="12" cy="6" rx="8" ry="3" /><path d="M4 6v6c0 1.7 3.6 3 8 3s8-1.3 8-3V6M4 12v6c0 1.7 3.6 3 8 3s8-1.3 8-3v-6" /></svg>
            <i aria-hidden="true" />
          </span>
          <button type="button" role="switch" aria-checked={aiOn} className={styles.ai} onClick={() => setAiOn(!aiOn)} aria-label="Chat AI" title={aiOn ? 'Chat AI đang bật. Bấm để tắt.' : 'Chat AI đang tắt. Bấm để bật (cần mạng, tính phí API).'}>
            AI<i aria-hidden="true" />
          </button>
          <button type="button" className={styles.theme} onClick={toggle} aria-label={theme === 'dark' ? 'Chuyển sang giao diện sáng' : 'Chuyển sang giao diện tối'} title={theme === 'dark' ? 'Giao diện sáng' : 'Giao diện tối'}>
            {theme === 'dark' ? (
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></svg>
            ) : (
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" /></svg>
            )}
          </button>
        </div>
      </header>
      <nav className={styles.tabbar} aria-label="Điều hướng nhanh" data-noprint>
        {NAV.map((n) => (
          <NavLink key={n.to} to={n.to} end={n.end} className={({ isActive }) => `${styles.tab} ${isActive ? styles.tabOn : ''}`}>
            <span className={styles.tabIcon}><Icon n={n.icon} />{n.to === '/on-tap' && dueBadge}</span>
            <span>{n.label}</span>
          </NavLink>
        ))}
      </nav>
    </>
  );
}

function Loading() {
  return <main className={styles.loading} role="status" aria-label="Đang tải trang"><span className={styles.spinner} aria-hidden="true" /></main>;
}

/** Ctrl+K (hoặc Cmd+K, hoặc phím /) mở tìm kiếm ở mọi trang. */
function useSearchHotkey(open: () => void) {
  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement | null;
      const typing = !!el && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName));
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); open(); }
      else if (e.key === '/' && !typing && !e.ctrlKey && !e.metaKey && !e.altKey) { e.preventDefault(); open(); }
    };
    window.addEventListener('keydown', on);
    return () => window.removeEventListener('keydown', on);
  }, [open]);
}

function Shell() {
  const [searching, setSearching] = useState(false);
  useSearchHotkey(() => setSearching(true));
  const aiOn = useAi((s) => s.enabled);
  return (
    <>
      <ScrollTop />
      <Header onSearch={() => setSearching(true)} />
      {searching && <Suspense fallback={null}><SearchPalette onClose={() => setSearching(false)} /></Suspense>}
      <Suspense fallback={<Loading />}>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/toa-nha" element={<BuildingMap />} />
          <Route path="/phong/:roomId" element={<RoomPage />} />
          <Route path="/thiet-bi/:deviceId" element={<DevicePage />} />
          <Route path="/hoc" element={<LearnPage />} />
          <Route path="/hoc/:lessonId" element={<LessonPage />} />
          <Route path="/on-tap" element={<PracticeHub />} />
          <Route path="/on-tap/the" element={<Flashcards />} />
          <Route path="/on-tap/quiz" element={<QuizSession />} />
          <Route path="/on-tap/phong-van" element={<Interview />} />
          <Route path="/on-tap/ca-truc" element={<ShiftSim />} />
          <Route path="/on-tap/ticket" element={<TicketQueue />} />
          <Route path="/on-tap/bao-canh-bao" element={<AlertStorm />} />
          <Route path="/on-tap/lab-mang" element={<NetLab />} />
          <Route path="/thuc-hanh" element={<BuildHub />} />
          <Route path="/thuc-hanh/lap-may-chu" element={<InstallLab />} />
          <Route path="/thuc-hanh/lap-rack" element={<RackLab />} />
          <Route path="/thuc-hanh/dieu-tra" element={<CaseHub />} />
          <Route path="/thuc-hanh/dieu-tra/:id" element={<CasePage />} />
          <Route path="/thuc-hanh/ban-mang" element={<NetBoard />} />
          <Route path="/thuc-hanh/xay-dc" element={<DcBuilder />} />
          <Route path="/quy-trinh" element={<ProceduresHub />} />
          <Route path="/quy-trinh/:procId" element={<ProcedurePage />} />
          <Route path="/chi-tay" element={<PointMode />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
      {aiOn && <Suspense fallback={null}><ChatDock /></Suspense>}
    </>
  );
}

export function App() {
  return (
    <HashRouter>
      <Shell />
    </HashRouter>
  );
}
