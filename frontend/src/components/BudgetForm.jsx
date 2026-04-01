import { useState } from 'react';
import { api, getErrorMessage } from '../api/client.js';

/**
 * Tạo ngân sách tháng (POST /budget). Cha gọi lại calendar + summary khi thành công.
 */
export function BudgetForm({ year, month, onCreated }) {
  const [totalAmount, setTotalAmount] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [localError, setLocalError] = useState(null);

  async function handleSubmit(e) {
    e.preventDefault();
    setLocalError(null);
    const value = parseFloat(totalAmount);
    if (!Number.isFinite(value) || value <= 0) {
      setLocalError('Nhập tổng ngân sách lớn hơn 0 (VNĐ).');
      return;
    }
    setSubmitting(true);
    try {
      await api.post('/budget', {
        total_amount: value,
        month,
        year,
      });
      setTotalAmount('');
      onCreated?.();
    } catch (err) {
      setLocalError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-900"
    >
      <h2 className="text-lg font-semibold text-slate-800 dark:text-slate-100">
        Tạo ngân sách tháng
      </h2>
      <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
        Tháng {month}/{year}. Hạn mức từng ngày được tạo tự động.
      </p>
      <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-end">
        <label className="flex flex-1 flex-col gap-1 text-sm font-medium text-slate-700 dark:text-slate-300">
          Tổng ngân sách (VNĐ)
          <input
            type="number"
            min="0"
            step="1"
            value={totalAmount}
            onChange={(e) => setTotalAmount(e.target.value)}
            placeholder="Ví dụ: 10000000"
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-slate-900 outline-none ring-emerald-500/30 focus:ring-2 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100"
            disabled={submitting}
          />
        </label>
        <button
          type="submit"
          disabled={submitting}
          className="rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700 disabled:opacity-50"
        >
          {submitting ? 'Đang tạo…' : 'Tạo ngân sách'}
        </button>
      </div>
      {localError && (
        <p className="mt-3 text-sm text-red-600 dark:text-red-400" role="alert">
          {localError}
        </p>
      )}
    </form>
  );
}
