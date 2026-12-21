import type { Device } from './types.ts';
import { upsOnline } from './devices/ups-online.ts';
import { crah } from './devices/crah.ts';
import { leafSwitch } from './devices/leaf-switch.ts';
import { transformer, ats, genset } from './devices/power-devices.ts';
import { chiller, coolingTower, rackPdu } from './devices/cooling-devices.ts';
import { mvSwitchgear, msb, chwPump, batteryBank, edgeRouter } from './devices/new-devices.ts';

export const DEVICES: Device[] = [
  upsOnline, crah, leafSwitch, transformer, ats, genset, chiller, coolingTower, rackPdu,
  mvSwitchgear, msb, chwPump, batteryBank, edgeRouter,
];
export const DEVICE_BY_ID: Record<string, Device> = Object.fromEntries(DEVICES.map((d) => [d.id, d]));

export { ROOMS, ROOM_BY_ID } from './rooms.ts';
export { EQUIPMENT, EQUIP_BY_ID } from './equipment/index.ts';
export { SCENES, SCENE_BY_ROOM } from './scenes.ts';
export { PILLARS, PILLAR_ORDER } from './pillars.ts';
export { LESSONS, LESSON_BY_ID, MODULES, UPCOMING } from './lessons/index.ts';
export { QUESTIONS, QUESTION_BY_ID } from './questions/bank.ts';
export type * from './types.ts';
export { PATHS } from './paths.ts';
export type { LearningPath, Domain } from './paths.ts';
export { PHOTOS } from './photos.ts';
export { FIGURES } from './figures.ts';
export type { Photo } from './photos.ts';
