/**
 * Pure domain logic for daily budget rows.
 *
 * Rules:
 * - adjusted_amount = base_amount + carry_over
 * - Only negative carry_over is propagated (overspend debt).
 *   Positive remaining is NOT added to the next day.
 *
 * VND: toàn bộ số tiền là đồng nguyên (không xu thập phân).
 */

export function toNumber(v) {
  if (v === null || v === undefined) return 0;
  const n = typeof v === 'string' ? parseFloat(v) : Number(v);
  return Number.isFinite(n) ? n : 0;
}

/** Làm tròn VND về số nguyên đồng */
export function roundMoney(n) {
  return Math.round(toNumber(n));
}

/**
 * Chia tổng ngân sách VND cho `dayCount` ngày: mỗi ngày số nguyên, tổng khớp chính xác.
 * Ví dụ 1.600.000 / 30 → 20 ngày × 53.333 + 10 ngày × 53.334 (phần dư +1 đồng cho vài ngày đầu).
 */
export function splitTotalEvenlyVND(totalAmount, dayCount) {
  if (dayCount <= 0) return [];
  const total = roundMoney(totalAmount);
  const base = Math.floor(total / dayCount);
  const remainder = total - base * dayCount;
  const amounts = [];
  for (let i = 0; i < dayCount; i++) {
    amounts.push(base + (i < remainder ? 1 : 0));
  }
  return amounts;
}

/**
 * Given ordered daily rows (each with base_amount, total_spent), compute
 * debt-only carry_over and adjusted_amount.
 * Returns rows ready for persistence: { id, carryOver, adjustedAmount, totalSpent }.
 */
export function recalcDailyChain(orderedRows) {
  let incomingCarry = 0;
  const updates = [];

  for (const row of orderedRows) {
    const base = roundMoney(toNumber(row.base_amount));
    const spent = roundMoney(toNumber(row.total_spent));
    const carryOver = Math.min(0, roundMoney(incomingCarry));
    const adjustedAmount = roundMoney(base + carryOver);
    const nextCarry = Math.min(0, roundMoney(adjustedAmount - spent));

    updates.push({
      id: row.id,
      carryOver,
      adjustedAmount,
      totalSpent: spent,
    });

    incomingCarry = nextCarry;
  }

  return updates;
}

/**
 * Build initial daily insert payloads (before DB ids exist) for a new budget.
 * ids are omitted; insert uses recalc order with total_spent = 0.
 */
export function buildInitialDailyRows(budgetId, year, month, baseAmounts, calendarDates) {
  const synthetic = baseAmounts.map((base, i) => ({
    id: null,
    base_amount: base,
    total_spent: 0,
    _calendarDate: calendarDates[i],
  }));

  const recalced = recalcDailyChain(synthetic);

  return recalced.map((u, i) => ({
    budgetId,
    calendarDate: calendarDates[i],
    baseAmount: roundMoney(toNumber(baseAmounts[i])),
    adjustedAmount: u.adjustedAmount,
    carryOver: u.carryOver,
    totalSpent: 0,
  }));
}
