import type { Equip } from '../types.ts';
import { EQUIP_POWER } from './power.ts';
import { EQUIP_COOLING } from './cooling.ts';
import { EQUIP_NETWORK } from './network.ts';
import { EQUIP_FACILITY } from './facility.ts';

export const EQUIPMENT: Equip[] = [...EQUIP_POWER, ...EQUIP_COOLING, ...EQUIP_NETWORK, ...EQUIP_FACILITY];
export const EQUIP_BY_ID: Record<string, Equip> = Object.fromEntries(EQUIPMENT.map((e) => [e.id, e]));
