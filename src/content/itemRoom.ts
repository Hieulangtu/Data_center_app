import { SCENES } from './scenes.ts';

/** Từ id thiết bị (thẻ đầy đủ hoặc thiết bị nhỏ) tới phòng chứa nó trong sơ đồ phòng. */
export const ROOM_OF_ITEM: Record<string, string> = (() => {
  const out: Record<string, string> = {};
  for (const sc of SCENES) for (const it of sc.items) out[it.id] ??= sc.roomId;
  return out;
})();

/** Đường dẫn tới trang phòng với thiết bị được chọn sẵn. */
export const itemPath = (id: string): string | undefined => (ROOM_OF_ITEM[id] ? `/phong/${ROOM_OF_ITEM[id]}?chon=${id}` : undefined);
