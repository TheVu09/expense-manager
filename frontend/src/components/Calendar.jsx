import { useMemo } from 'react';
import { DayCard } from './DayCard.jsx';
import { getDaysInMonth, getFirstDayWeekday } from '../utils/calendar.js';
import { calendarDateKey } from '../utils/money.js';

/** Thứ trong tuần theo getDay(): 0 = CN … 6 = T7 */
const WEEKDAYS = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];

/**
 * Lưới cả tháng: gắn dữ liệu API `days` vào từng ô lịch.
 */
export function Calendar({ year, month, days = [], onExpensesSaved }) {
  const { cells, daysInMonth } = useMemo(() => {
    const startWeekday = getFirstDayWeekday(year, month);
    const daysInMonth = getDaysInMonth(year, month);
    const byDate = new Map(days.map((d) => [d.calendarDate, d]));
    const cells = [];

    for (let i = 0; i < startWeekday; i++) {
      cells.push({ type: 'empty', key: `pad-${i}` });
    }
    for (let d = 1; d <= daysInMonth; d++) {
      const key = calendarDateKey(year, month, d);
      cells.push({
        type: 'day',
        key,
        day: byDate.get(key) ?? null,
        dayNum: d,
      });
    }
    return { cells, daysInMonth };
  }, [year, month, days]);

  return (
    <section className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-slate-900 sm:p-6">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
        <h2 className="text-lg font-semibold text-slate-800 dark:text-slate-100">Lịch tháng</h2>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          {daysInMonth} ngày · đỏ = vượt hạn trong ngày · xanh = chi tiêu dưới hạn
        </p>
      </div>

      <div className="grid grid-cols-7 gap-1 text-center text-[10px] font-semibold text-slate-500 sm:gap-2 sm:text-xs dark:text-slate-400">
        {WEEKDAYS.map((w) => (
          <div key={w} className="py-1">
            {w}
          </div>
        ))}
      </div>

      <div className="mt-1 grid grid-cols-7 gap-1 sm:gap-2">
        {cells.map((cell) => {
          if (cell.type === 'empty') {
            return <div key={cell.key} className="min-h-[120px] rounded-xl bg-slate-50/50 dark:bg-slate-800/30" />;
          }
          if (!cell.day) {
            return (
              <div
                key={cell.key}
                className="flex min-h-[120px] items-center justify-center rounded-xl border border-dashed border-slate-200 text-xs text-slate-400 dark:border-slate-700"
              >
                {cell.dayNum}
              </div>
            );
          }
          return (
            <DayCard
              key={cell.key}
              day={cell.day}
              year={year}
              month={month}
              onExpensesSaved={onExpensesSaved}
              compact
            />
          );
        })}
      </div>
    </section>
  );
}
