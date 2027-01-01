import { useState } from 'react';

/** Giữ tối đa 40 bước trước đó để hoàn tác. Trạng thái thật nằm ở nơi lưu. */
export function useUndo<T>(state: T, save: (s: T) => void): { state: T; set: (s: T) => void; undo: () => void; canUndo: boolean } {
  const [past, setPast] = useState<T[]>([]);
  return {
    state,
    set: (n) => { if (n === state) return; setPast((p) => [...p.slice(-39), state]); save(n); },
    undo: () => { const last = past[past.length - 1]; if (last === undefined) return; setPast((p) => p.slice(0, -1)); save(last); },
    canUndo: past.length > 0,
  };
}
