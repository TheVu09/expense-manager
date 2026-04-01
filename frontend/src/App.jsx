import { useCallback, useEffect, useState } from 'react';
import { api, getErrorMessage } from './api/client.js';
import { BudgetForm } from './components/BudgetForm.jsx';
import { Calendar } from './components/Calendar.jsx';
import { Summary } from './components/Summary.jsx';

function currentYm() {
  const n = new Date();
  return { year: n.getFullYear(), month: n.getMonth() + 1 };
}

export default function App() {
  const [{ year, month }, setYm] = useState(currentYm);
  const [calendarData, setCalendarData] = useState(null);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const refreshMonth = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const daysRes = await api.get('/budget/days', { params: { year, month } });
      setCalendarData(daysRes.data.data);
      try {
        const sumRes = await api.get('/summary', { params: { year, month } });
        setSummary(sumRes.data.data);
      } catch {
        setSummary(null);
      }
    } catch (e) {
      if (e.response?.status === 404) {
        setCalendarData(null);
        setSummary(null);
      } else {
        setError(getErrorMessage(e));
        setCalendarData(null);
        setSummary(null);
      }
    } finally {
      setLoading(false);
    }
  }, [year, month]);

  useEffect(() => {
    refreshMonth();
  }, [refreshMonth]);

  function shiftMonth(delta) {
    setYm((prev) => {
      let m = prev.month + delta;
      let y = prev.year;
      while (m > 12) {
        m -= 12;
        y += 1;
      }
      while (m < 1) {
        m += 12;
        y -= 1;
      }
      return { year: y, month: m };
    });
  }

  const monthLabel = new Date(year, month - 1, 1).toLocaleString('vi-VN', {
    month: 'long',
    year: 'numeric',
  });

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-100 to-slate-200/80 text-slate-900 dark:from-slate-950 dark:to-slate-900 dark:text-slate-100">
      <header className="border-b border-slate-200/80 bg-white/80 backdrop-blur dark:border-slate-800 dark:bg-slate-900/80">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              Quản lý chi tiêu
            </h1>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => shiftMonth(-1)}
              className="rounded-xl border border-slate-200 px-3 py-2 text-sm font-medium hover:bg-slate-50 dark:border-slate-600 dark:hover:bg-slate-800"
            >
              ← Tháng trước
            </button>
            <span className="min-w-[10rem] text-center text-sm font-semibold capitalize text-slate-800 dark:text-slate-200">
              {monthLabel}
            </span>
            <button
              type="button"
              onClick={() => shiftMonth(1)}
              className="rounded-xl border border-slate-200 px-3 py-2 text-sm font-medium hover:bg-slate-50 dark:border-slate-600 dark:hover:bg-slate-800"
            >
              Tháng sau →
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-6 px-4 py-8">
        {error && (
          <div
            className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 dark:border-red-900 dark:bg-red-950/40 dark:text-red-200"
            role="alert"
          >
            {error}
          </div>
        )}

        <Summary data={summary} loading={loading} />

        {!calendarData && !loading && (
          <BudgetForm year={year} month={month} onCreated={refreshMonth} />
        )}

        {calendarData && (
          <Calendar
            year={year}
            month={month}
            days={calendarData.days}
            onExpensesSaved={refreshMonth}
          />
        )}

        {loading && !calendarData && (
          <p className="text-center text-sm text-slate-500">Đang tải tháng…</p>
        )}
      </main>
    </div>
  );
}
