import type { Equip, Pillar } from '../types.ts';

interface Extra {
  facts?: string[];
  needsVerify?: boolean;
  lessons?: string[];
}

/**
 * Tạo một mục thiết bị nhỏ. Thứ tự: id, trụ cột, tên Việt, tên Anh, tên ngắn,
 * là gì, làm gì, nằm ở đâu, hỏng thì sao, NOC làm gì.
 */
export function eq(
  id: string,
  pillar: Pillar,
  nameVi: string,
  nameEn: string,
  short: string,
  is: string,
  does: string,
  where: string,
  fail: string,
  noc: string,
  extra: Extra = {},
): Equip {
  return { id, pillar, nameVi, nameEn, short, is, does, where, fail, noc, ...extra };
}
