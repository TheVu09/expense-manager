/**
 * Lịch Gregorian ổn định (UTC) — khớp số ngày / thứ đầu tháng với backend.
 * Tháng truyền vào: 1 = tháng 1 … 12 = tháng 12.
 */

export function getDaysInMonth(year, month1To12) {
  if (month1To12 < 1 || month1To12 > 12) return 0;
  return new Date(Date.UTC(year, month1To12, 0)).getUTCDate();
}

/** 0 = Chủ nhật … 6 = Thứ bảy */
export function getFirstDayWeekday(year, month1To12) {
  return new Date(Date.UTC(year, month1To12 - 1, 1)).getUTCDay();
}
