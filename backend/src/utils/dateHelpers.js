/**
 * Số ngày trong tháng dương lịch (tháng 1–12), tính theo UTC để khớp lịch Gregorian
 * (tránh lệch do timezone máy chủ).
 */
export function getDaysInMonth(year, month1To12) {
  if (month1To12 < 1 || month1To12 > 12) return 0;
  return new Date(Date.UTC(year, month1To12, 0)).getUTCDate();
}

/**
 * Ngày đầu tháng là thứ mấy: 0 = CN … 6 = T7 (UTC, khớp lưới lịch).
 */
export function getFirstDayWeekdayUTC(year, month1To12) {
  return new Date(Date.UTC(year, month1To12 - 1, 1)).getUTCDay();
}

/**
 * Build YYYY-MM-DD for a day within month (day 1-based).
 */
export function toCalendarDate(year, month, day) {
  const m = String(month).padStart(2, '0');
  const d = String(day).padStart(2, '0');
  return `${year}-${m}-${d}`;
}

/**
 * Chuẩn hóa ngày từ MySQL (DATE) để khớp key lịch — không dùng toISOString()
 * (UTC có thể lùi 1 ngày so với ngày lưu trong DB ở múi giờ VN).
 */
export function formatCalendarDateFromDb(value) {
  if (value == null || value === '') return '';
  if (typeof value === 'string') {
    const m = value.match(/^(\d{4}-\d{2}-\d{2})/);
    return m ? m[1] : String(value).slice(0, 10);
  }
  if (value instanceof Date && !Number.isNaN(value.getTime())) {
    const y = value.getFullYear();
    const mo = String(value.getMonth() + 1).padStart(2, '0');
    const d = String(value.getDate()).padStart(2, '0');
    return `${y}-${mo}-${d}`;
  }
  return String(value).slice(0, 10);
}
