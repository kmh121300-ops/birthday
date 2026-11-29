import { describe, expect, it } from 'vitest';
import {
  calculateAge,
  calculateLoveDuration,
  getKstDateParts,
  padTwo,
  parseKstDateMidnight,
} from '../../src/utils/date';

describe('Asia/Seoul 연애 D-day 및 경과 시간 계산', () => {
  it('사귄 첫날(2025-05-14 00:00:00 KST)을 D+1일, 경과 0일 0시간 0분 0초로 계산한다', () => {
    const startKst = new Date('2025-05-14T00:00:00+09:00');
    const result = calculateLoveDuration('2025-05-14', startKst);
    expect(result.isBeforeStart).toBe(false);
    expect(result.dDay).toBe(1);
    expect(result.elapsedDays).toBe(0);
    expect(result.hours).toBe(0);
    expect(result.minutes).toBe(0);
    expect(result.seconds).toBe(0);
  });

  it('사귄 첫날 23:59:59 KST도 여전히 D+1일이다', () => {
    const endOfDay1 = new Date('2025-05-14T23:59:59+09:00');
    const result = calculateLoveDuration('2025-05-14', endOfDay1);
    expect(result.dDay).toBe(1);
    expect(result.elapsedDays).toBe(0);
    expect(result.hours).toBe(23);
    expect(result.minutes).toBe(59);
    expect(result.seconds).toBe(59);
  });

  it('다음날 00:00:00 KST(UTC 기준 전날 15:00:00Z)에 정확히 D+2일로 전환된다', () => {
    const day2MidnightUtc = new Date('2025-05-14T15:00:00Z');
    const result = calculateLoveDuration('2025-05-14', day2MidnightUtc);
    expect(result.dDay).toBe(2);
    expect(result.elapsedDays).toBe(1);
    expect(result.hours).toBe(0);
  });

  it('2026년 11월 30일 생일 기준일(12:34:56 KST)의 D-day와 경과 시간을 정확히 계산한다', () => {
    const birthday = new Date('2026-11-30T12:34:56+09:00');
    const result = calculateLoveDuration('2025-05-14', birthday);
    // 2025-05-14 -> 2026-05-14 (365일) + 5/14~11/30 (17+30+31+31+30+31+30 = 200일) = 565일 경과 -> D+566
    expect(result.elapsedDays).toBe(565);
    expect(result.dDay).toBe(566);
    expect(result.hours).toBe(12);
    expect(result.minutes).toBe(34);
    expect(result.seconds).toBe(56);
  });

  it('시작일 이전 날짜에 대해서는 안전하게 0과 isBeforeStart=true를 반환한다', () => {
    const before = new Date('2025-05-13T23:59:59+09:00');
    const result = calculateLoveDuration('2025-05-14', before);
    expect(result.isBeforeStart).toBe(true);
    expect(result.dDay).toBe(0);
    expect(result.elapsedDays).toBe(0);
  });

  it('잘못된 날짜 형식은 예외를 던진다', () => {
    expect(() => parseKstDateMidnight('2025/05/14')).toThrow();
  });

  it('UTC 시각을 Asia/Seoul 날짜 파트로 정확히 변환한다', () => {
    // 2026-11-29 15:30:00 UTC === 2026-11-30 00:30:00 KST
    const parts = getKstDateParts(new Date('2026-11-29T15:30:00Z'));
    expect(parts).toEqual({ year: 2026, month: 11, day: 30 });
  });

  it('2002-11-30 출생자의 2026-11-30 만 나이를 24세로 계산한다', () => {
    expect(calculateAge('2002-11-30', '2026-11-30')).toBe(24);
    expect(calculateAge('2002-11-30', '2026-11-29')).toBe(23);
  });

  it('2025-05-14 23:30 KST 기준으로 경과 시간을 정확히 계산한다', () => {
    const halfHourLater = new Date('2025-05-15T00:00:00+09:00');
    const r1 = calculateLoveDuration('2025-05-14 23:30', halfHourLater);
    expect(r1.isBeforeStart).toBe(false);
    expect(r1.dDay).toBe(2);
    expect(r1.elapsedDays).toBe(0);
    expect(r1.hours).toBe(0);
    expect(r1.minutes).toBe(30);
    expect(r1.seconds).toBe(0);

    const beforeStart = new Date('2025-05-14T23:29:59+09:00');
    expect(calculateLoveDuration('2025-05-14 23:30', beforeStart).isBeforeStart).toBe(true);
  });

  it('padTwo가 두 자리 숫자를 올바르게 포맷한다', () => {
    expect(padTwo(0)).toBe('00');
    expect(padTwo(7)).toBe('07');
    expect(padTwo(24)).toBe('24');
  });
});
