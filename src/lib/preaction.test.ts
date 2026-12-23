import { describe, expect, it } from 'vitest';
import { SCENARIO_INPUTS, evaluate } from './preaction.ts';
import type { SysType } from './preaction.ts';

const ALL: SysType[] = ['wet', 'dry', 'pre-non', 'pre-single', 'pre-double'];
const none = { fire: false, smoke: false, headFused: false, pipeDamage: false };

describe('hệ chữa cháy nước: tiền tác động', () => {
  it('bình thường: không hệ nào có nước ra', () => {
    for (const s of ALL) expect(evaluate(s, none).discharging).toBe(false);
  });

  it('cháy thật: mọi hệ đều đưa nước vào đám cháy', () => {
    for (const s of ALL) expect(evaluate(s, SCENARIO_INPUTS.fire.i).suppressing).toBe(true);
  });

  it('cháy thật: ống ướt và pre-action một khóa không bị chậm, ống khô và hai khóa bị chậm', () => {
    expect(evaluate('wet', SCENARIO_INPUTS.fire.i).transitDelay).toBe(false);
    expect(evaluate('pre-single', SCENARIO_INPUTS.fire.i).transitDelay).toBe(false);
    expect(evaluate('dry', SCENARIO_INPUTS.fire.i).transitDelay).toBe(true);
    expect(evaluate('pre-double', SCENARIO_INPUTS.fire.i).transitDelay).toBe(true);
  });

  it('xe nâng va vỡ đầu phun: ống ướt, ống khô và pre-action không khóa làm ướt thiết bị; một khóa và hai khóa thì không', () => {
    const i = SCENARIO_INPUTS.forklift.i;
    expect(evaluate('wet', i).flooding).toBe(true);
    expect(evaluate('dry', i).flooding).toBe(true);
    expect(evaluate('pre-non', i).flooding).toBe(true);
    expect(evaluate('pre-single', i).flooding).toBe(false);
    expect(evaluate('pre-single', i).troubleAlarm).toBe(true);
    expect(evaluate('pre-double', i).flooding).toBe(false);
    expect(evaluate('pre-double', i).troubleAlarm).toBe(true);
  });

  it('báo khói giả: không hệ nào có nước ra, nhưng pre-action làm ống đầy nước chờ', () => {
    const i = SCENARIO_INPUTS.dust.i;
    for (const s of ALL) expect(evaluate(s, i).flooding).toBe(false);
    expect(evaluate('pre-single', i).pipeWater).toBe(true);
    expect(evaluate('pre-non', i).pipeWater).toBe(true);
    expect(evaluate('pre-double', i).pipeWater).toBe(false);
    expect(evaluate('dry', i).pipeWater).toBe(false);
  });

  it('hai khóa chỉ mở van khi đủ cả khói lẫn mất áp khí', () => {
    expect(evaluate('pre-double', { ...none, smoke: true }).valveOpen).toBe(false);
    expect(evaluate('pre-double', { ...none, headFused: true }).valveOpen).toBe(false);
    expect(evaluate('pre-double', { ...none, smoke: true, headFused: true }).valveOpen).toBe(true);
  });

  it('cháy mà ống bị va trước: ống ướt, khô, không khóa có nước ra; hai khóa cũng có vì đủ hai điều kiện', () => {
    const i = SCENARIO_INPUTS.leak.i;
    for (const s of ALL) expect(evaluate(s, i).suppressing).toBe(true);
  });
});
