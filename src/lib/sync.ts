import { create } from 'zustand';
import { useProgress } from './progress.ts';
import { mergeProgress, sameProgress } from './merge.ts';
import type { ProgressData } from './merge.ts';

export type SyncStatus = 'connecting' | 'saved' | 'saving' | 'offline';

/** Trạng thái đồng bộ với máy chủ lưu tiến độ (cổng 3001, SQLite). */
export const useSync = create<{ status: SyncStatus }>(() => ({ status: 'connecting' }));
const setStatus = (status: SyncStatus) => useSync.setState({ status });

const pick = (): ProgressData => {
  const { lessonsDone, cards, studyDays, saves } = useProgress.getState();
  return { lessonsDone, cards, studyDays, saves };
};

async function put(data: ProgressData): Promise<boolean> {
  try {
    const r = await fetch('/api/progress', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) });
    return r.ok;
  } catch {
    return false;
  }
}

let started = false;
let timer: ReturnType<typeof setTimeout> | undefined;

/**
 * Bước 1: lấy dữ liệu từ máy chủ và gộp với dữ liệu trong trình duyệt (nếu có).
 * Bước 2: chỉ sau khi gộp xong mới bắt đầu ghi ngược lên máy chủ, để dữ liệu trống không đè mất dữ liệu cũ.
 * Nếu máy chủ không chạy, app vẫn dùng bình thường bằng localStorage và thử kết nối lại sau 15 giây.
 */
async function connect(): Promise<void> {
  let server: ProgressData | null;
  try {
    const r = await fetch('/api/progress');
    if (!r.ok) throw new Error('http');
    server = ((await r.json()) as { data: ProgressData | null }).data;
  } catch {
    setStatus('offline');
    setTimeout(() => void connect(), 15000);
    return;
  }

  const local = pick();
  const merged = server ? mergeProgress(local, server) : local;
  if (!sameProgress(merged, local)) useProgress.setState(merged);
  if (!server || !sameProgress(merged, server)) await put(merged);
  setStatus('saved');

  let last = JSON.stringify(pick());
  useProgress.subscribe(() => {
    const now = JSON.stringify(pick());
    if (now === last) return;
    last = now;
    setStatus('saving');
    clearTimeout(timer);
    timer = setTimeout(async () => setStatus((await put(pick())) ? 'saved' : 'offline'), 700);
  });
}

export function startSync(): void {
  if (started) return;
  started = true;
  void connect();
}
