import { RACK_U } from '../../lib/rackLab.ts';

/** Chiều cao một U trên màn hình (px) */
export const UH = 20;
/** Bề rộng vùng lắp thiết bị giữa hai trụ (px) */
export const RACK_W = 300;
/** Tọa độ đỉnh của thiết bị cao h U, đáy ở U số u */
export const yOf = (u: number, h: number) => (RACK_U - (u + h - 1)) * UH;
