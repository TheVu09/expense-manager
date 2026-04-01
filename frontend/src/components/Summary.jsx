import { money } from '../utils/money.js';

/**
 * Tổng tháng từ GET /summary: đã chi, còn lại hoặc nợ.
 */
export function Summary({ data, loading }) {
  if (loading && !data) {
    return (
      <div className="animate-pulse rounded-2xl border border-slate-200/80 bg-slate-100 p-6 dark:border-slate-700 dark:bg-slate-800/50">
        <div className="h-4 w-32 rounded bg-slate-200 dark:bg-slate-700" />
        <div className="mt-4 h-8 w-48 rounded bg-slate-200 dark:bg-slate-700" />
      </div>
    );
  }

  if (!data) return null;

  const { totalBudget, totalSpent, debt, remainingIfUnderBudget, isOverBudget } = data;

  return (
    <section
      className={`rounded-2xl border p-6 shadow-sm ${
        isOverBudget
          ? 'border-red-200 bg-red-50/90 dark:border-red-900/50 dark:bg-red-950/30'
          : 'border-emerald-200 bg-emerald-50/80 dark:border-emerald-900/40 dark:bg-emerald-950/25'
      }`}
      aria-live="polite"
    >
      <h2 className="text-sm font-semibold text-slate-600 dark:text-slate-400">Tổng kết tháng</h2>
      <dl className="mt-4 grid gap-4 sm:grid-cols-3">
        <div>
          <dt className="text-xs text-slate-500 dark:text-slate-400">Tổng ngân sách</dt>
          <dd className="text-xl font-semibold tabular-nums text-slate-900 dark:text-slate-50">
            {money.format(totalBudget)}
          </dd>
        </div>
        <div>
          <dt className="text-xs text-slate-500 dark:text-slate-400">Tổng đã chi</dt>
          <dd className="text-xl font-semibold tabular-nums text-slate-900 dark:text-slate-50">
            {money.format(totalSpent)}
          </dd>
        </div>
        <div>
          <dt className="text-xs text-slate-500 dark:text-slate-400">
            {isOverBudget ? 'Vượt ngân sách (nợ)' : 'Còn lại'}
          </dt>
          <dd
            className={`text-xl font-semibold tabular-nums ${
              isOverBudget ? 'text-red-700 dark:text-red-400' : 'text-emerald-700 dark:text-emerald-400'
            }`}
          >
            {isOverBudget ? money.format(debt) : money.format(remainingIfUnderBudget)}
          </dd>
        </div>
      </dl>
    </section>
  );
}
