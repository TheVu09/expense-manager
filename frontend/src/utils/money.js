/** Định dạng tiền Việt Nam (VND), không phần thập phân hiển thị. */
export const money = new Intl.NumberFormat('vi-VN', {
  style: 'currency',
  currency: 'VND',
  maximumFractionDigits: 0,
  minimumFractionDigits: 0,
});

export function pad2(n) {
  return String(n).padStart(2, '0');
}

export function calendarDateKey(year, month, day) {
  return `${year}-${pad2(month)}-${pad2(day)}`;
}
