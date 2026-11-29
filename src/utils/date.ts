/**
 * Asia/Seoul 기준 연애 D-day, 경과 시간, 만 나이 계산 유틸리티
 * 브라우저의 로컬 시간대와 무관하게 한국 표준시(KST, UTC+9) 기준으로 정확히 계산합니다.
 */

const KST_OFFSET_MINUTES = 9 * 60; // Asia/Seoul은 일광절약시간(DST)이 없는 UTC+9 고정
const KST_OFFSET_MS = KST_OFFSET_MINUTES * 60 * 1000;
const MS_PER_SECOND = 1000;
const MS_PER_MINUTE = 60 * MS_PER_SECOND;
const MS_PER_HOUR = 60 * MS_PER_MINUTE;
const MS_PER_DAY = 24 * MS_PER_HOUR;

export interface LoveDuration {
  /** 사귄 첫날을 1일로 계산한 D-day (예: 시작 당일 = 1) */
  dDay: number;
  /** 연애 시작일 00:00:00 KST부터 실제로 경과한 일수 */
  elapsedDays: number;
  /** 일수를 제외한 나머지 시간 (0 ~ 23) */
  hours: number;
  /** 시간을 제외한 나머지 분 (0 ~ 59) */
  minutes: number;
  /** 분을 제외한 나머지 초 (0 ~ 59) */
  seconds: number;
  /** 시작일 이전인지 여부 */
  isBeforeStart: boolean;
}

/**
 * YYYY-MM-DD 또는 YYYY-MM-DD HH:mm(:ss) 형식의 문자열을
 * Asia/Seoul 기준 UTC 타임스탬프(ms)와 날짜 파트로 변환합니다.
 */
export function parseKstDateTime(dateTimeStr: string): {
  timestampMs: number;
  midnightMs: number;
} {
  const match =
    /^(\d{4})-(\d{2})-(\d{2})(?:[ T](\d{2}):(\d{2})(?::(\d{2}))?)?$/.exec(
      dateTimeStr.trim()
    );
  if (!match) {
    throw new Error(
      `Invalid date format (expected YYYY-MM-DD or YYYY-MM-DD HH:mm): ${dateTimeStr}`
    );
  }
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const hour = match[4] ? Number(match[4]) : 0;
  const minute = match[5] ? Number(match[5]) : 0;
  const second = match[6] ? Number(match[6]) : 0;

  const midnightMs = Date.UTC(year, month - 1, day, 0, 0, 0, 0) - KST_OFFSET_MS;
  const timestampMs =
    Date.UTC(year, month - 1, day, hour, minute, second, 0) - KST_OFFSET_MS;

  return { timestampMs, midnightMs };
}

/**
 * YYYY-MM-DD 형식의 날짜 문자열을 Asia/Seoul 자정(00:00:00+09:00)의 UTC 타임스탬프(ms)로 변환합니다.
 */
export function parseKstDateMidnight(dateStr: string): number {
  return parseKstDateTime(dateStr).midnightMs;
}

/**
 * 임의의 Date 객체를 Asia/Seoul 기준의 연/월/일 튜플로 변환합니다.
 */
export function getKstDateParts(date: Date): {
  year: number;
  month: number;
  day: number;
} {
  const kstMs = date.getTime() + KST_OFFSET_MS;
  const kstDate = new Date(kstMs);
  return {
    year: kstDate.getUTCFullYear(),
    month: kstDate.getUTCMonth() + 1,
    day: kstDate.getUTCDate(),
  };
}

/**
 * 연애 시작 시각(YYYY-MM-DD 또는 YYYY-MM-DD HH:mm, Asia/Seoul 기준)부터 현재 시각까지의
 * D-day(첫날 = 1일)와 실제 경과 시간(일/시간/분/초)을 계산합니다.
 */
export function calculateLoveDuration(
  anniversaryDateStr: string,
  now: Date = new Date()
): LoveDuration {
  const { timestampMs: startMs, midnightMs: startMidnightMs } =
    parseKstDateTime(anniversaryDateStr);
  const nowMs = now.getTime();
  const diffMs = nowMs - startMs;

  if (diffMs < 0) {
    return {
      dDay: 0,
      elapsedDays: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      isBeforeStart: true,
    };
  }

  // KST 달력 기준 날짜 차이로 D-day 계산 (사귄 당일 = 1일)
  const nowParts = getKstDateParts(now);
  const nowMidnightMs =
    Date.UTC(nowParts.year, nowParts.month - 1, nowParts.day, 0, 0, 0, 0) -
    KST_OFFSET_MS;
  const calendarDaysDiff = Math.floor((nowMidnightMs - startMidnightMs) / MS_PER_DAY);
  const dDay = calendarDaysDiff + 1;

  // 실제 경과 시간 계산 (지정된 시작 시·분·초 기준)
  const elapsedDays = Math.floor(diffMs / MS_PER_DAY);
  const remAfterDays = diffMs % MS_PER_DAY;
  const hours = Math.floor(remAfterDays / MS_PER_HOUR);
  const remAfterHours = remAfterDays % MS_PER_HOUR;
  const minutes = Math.floor(remAfterHours / MS_PER_MINUTE);
  const seconds = Math.floor((remAfterHours % MS_PER_MINUTE) / MS_PER_SECOND);

  return {
    dDay,
    elapsedDays,
    hours,
    minutes,
    seconds,
    isBeforeStart: false,
  };
}

/**
 * 생년월일과 기준일(YYYY-MM-DD)로 만 나이를 계산합니다.
 */
export function calculateAge(birthDateStr: string, targetDateStr: string): number {
  const bMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(birthDateStr.trim());
  const tMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(targetDateStr.trim());
  if (!bMatch || !tMatch) return 0;

  const bYear = Number(bMatch[1]);
  const bMonth = Number(bMatch[2]);
  const bDay = Number(bMatch[3]);

  const tYear = Number(tMatch[1]);
  const tMonth = Number(tMatch[2]);
  const tDay = Number(tMatch[3]);

  let age = tYear - bYear;
  if (tMonth < bMonth || (tMonth === bMonth && tDay < bDay)) {
    age -= 1;
  }
  return Math.max(0, age);
}

/**
 * 두 자리 숫자 패딩 (예: 5 -> "05")
 */
export function padTwo(num: number): string {
  return String(Math.max(0, Math.floor(num))).padStart(2, '0');
}
