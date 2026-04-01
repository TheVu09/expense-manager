import { useId, useState } from 'react';
import { api, getErrorMessage } from '../api/client.js';
import { money } from '../utils/money.js';

function emptyLine() {
  return { key: crypto.randomUUID(), amount: '', description: '' };
}

/**
 * Một ô lịch: hạn được phép (adjusted), đã chi, còn lại + nhiều dòng chi (POST /expense từng dòng).
 */
export function DayCard({ day, year, month, onExpensesSaved, compact }) {
  const formId = useId();
  const [lines, setLines] = useState([emptyLine()]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  const { calendarDate, adjustedAmount, totalSpent, remaining } = day;
  const dayNum = parseInt(calendarDate.slice(8, 10), 10);
  const overspent = remaining < 0;
  const savingDay = remaining > 0 && totalSpent < adjustedAmount;

  const borderClass = overspent
    ? 'border-red-300 ring-1 ring-red-200/80 dark:border-red-800 dark:ring-red-900/50'
    : savingDay
      ? 'border-emerald-300 ring-1 ring-emerald-200/70 dark:border-emerald-800 dark:ring-emerald-900/40'
      : 'border-slate-200/90 dark:border-slate-700';

  function updateLine(index, field, value) {
    setLines((prev) => {
      const next = [...prev];
      next[index] = { ...next[index], [field]: value };
      return next;
    });
  }

  function addLine() {
    setLines((prev) => [...prev, emptyLine()]);
  }

  function removeLine(index) {
    setLines((prev) => (prev.length <= 1 ? prev : prev.filter((_, i) => i !== index)));
  }

  async function handleSaveExpenses(e) {
    e.preventDefault();
    setError(null);

    const payloads = lines
      .map((l) => ({
        amount: parseFloat(l.amount),
        description: l.description.trim() || undefined,
      }))
      .filter((l) => Number.isFinite(l.amount) && l.amount > 0);

    if (payloads.length === 0) {
      setError('Thêm ít nhất một số tiền dương (VNĐ).');
      return;
    }

    setSaving(true);
    try {
      for (const p of payloads) {
        await api.post('/expense', {
          year,
          month,
          calendar_date: calendarDate,
          amount: p.amount,
          description: p.description,
        });
      }
      setLines([emptyLine()]);
      await onExpensesSaved?.();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  return (
    <article
      className={`flex h-full flex-col rounded-xl border bg-white p-2 shadow-sm dark:bg-slate-900 sm:p-3 ${borderClass}`}
    >
      <header className="flex items-baseline justify-between gap-1 border-b border-slate-100 pb-2 dark:border-slate-800">
        <span className="text-lg font-bold text-slate-800 dark:text-slate-100">{dayNum}</span>
        {overspent && (
          <span className="rounded-full bg-red-100 px-1.5 py-0.5 text-[10px] font-semibold text-red-700 dark:bg-red-950 dark:text-red-300">
            Vượt
          </span>
        )}
        {!overspent && savingDay && totalSpent > 0 && (
          <span className="rounded-full bg-emerald-100 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
            Tiết kiệm
          </span>
        )}
      </header>

      <dl className={`mt-2 space-y-1 text-[11px] leading-tight sm:text-xs ${compact ? 'hidden sm:block' : ''}`}>
        <div className="flex justify-between gap-1 text-slate-500 dark:text-slate-400">
          <dt>Được chi</dt>
          <dd className="tabular-nums text-slate-800 dark:text-slate-200">{money.format(adjustedAmount)}</dd>
        </div>
        <div className="flex justify-between gap-1 text-slate-500 dark:text-slate-400">
          <dt>Đã chi</dt>
          <dd className="tabular-nums text-slate-800 dark:text-slate-200">{money.format(totalSpent)}</dd>
        </div>
        <div
          className={`flex justify-between gap-1 font-medium ${overspent ? 'text-red-600 dark:text-red-400' : 'text-emerald-700 dark:text-emerald-400'
            }`}
        >
          <dt>Còn lại</dt>
          <dd className="tabular-nums">{money.format(remaining)}</dd>
        </div>
      </dl>

      {compact && (
        <p className="mt-1 text-[10px] text-slate-600 dark:text-slate-400 sm:hidden">
          <span className="tabular-nums">{money.format(adjustedAmount)}</span>
          {' · '}
          <span className="tabular-nums">{money.format(totalSpent)}</span>
          {' · '}
          <span className={overspent ? 'text-red-600' : 'text-emerald-600'}>{money.format(remaining)}</span>
        </p>
      )}

      <form id={formId} onSubmit={handleSaveExpenses} className="mt-auto border-t border-slate-100 pt-2 dark:border-slate-800">
        <p className="mb-1.5 text-[10px] font-medium text-slate-500 dark:text-slate-400">Thêm chi tiêu</p>
        <div className="max-h-40 space-y-2 overflow-y-auto pr-0.5">
          {lines.map((line, index) => (
            <div key={line.key} className="flex flex-col gap-1.5">
              <input
                type="number"
                min="0"
                step="1"
                inputMode="numeric"
                value={line.amount}
                onChange={(e) => updateLine(index, 'amount', e.target.value)}
                placeholder="Số tiền"
                className="w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs dark:border-slate-600 dark:bg-slate-800"
                disabled={saving}
              />
              <input
                type="text"
                value={line.description}
                onChange={(e) => updateLine(index, 'description', e.target.value)}
                placeholder="Ghi chú"
                className="w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs dark:border-slate-600 dark:bg-slate-800"
                disabled={saving}
              />
              {lines.length > 1 && (
                <button
                  type="button"
                  onClick={() => removeLine(index)}
                  className="self-end rounded-lg px-1 text-xs text-slate-400 hover:text-red-600"
                  disabled={saving}
                  aria-label="Xóa dòng"
                >
                  ×
                </button>
              )}
            </div>
          ))}
        </div>
        <div className="mt-2 flex flex-wrap gap-1">
          <button
            type="button"
            onClick={addLine}
            disabled={saving}
            className="rounded-lg border border-slate-200 px-2 py-1 text-[10px] font-medium text-slate-600 hover:bg-slate-50 dark:border-slate-600 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            + Dòng
          </button>
          <button
            type="submit"
            disabled={saving}
            className="rounded-lg bg-slate-800 px-2 py-1 text-[10px] font-semibold text-white hover:bg-slate-900 disabled:opacity-50 dark:bg-emerald-600 dark:hover:bg-emerald-700"
          >
            {saving ? 'Đang lưu…' : 'Lưu'}
          </button>
        </div>
        {error && (
          <p className="mt-1 text-[10px] text-red-600 dark:text-red-400" role="alert">
            {error}
          </p>
        )}
      </form>
    </article>
  );
}
