import { AppError } from '../middleware/errorHandler.js';
import { assertDateInMonth } from '../utils/validateDateInMonth.js';
import { BudgetRepository } from '../repositories/budget.repository.js';
import { DailyLimitRepository } from '../repositories/dailyLimit.repository.js';
import { ExpenseRepository } from '../repositories/expense.repository.js';
import { recalcDailyChain, roundMoney } from './dailyChain.service.js';

/**
 * Application service: record expenses and refresh debt rollover for following days.
 */
export class ExpenseService {
  constructor(pool) {
    this.pool = pool;
    this.budgetRepo = new BudgetRepository(pool);
    this.dailyRepo = new DailyLimitRepository(pool);
    this.expenseRepo = new ExpenseRepository(pool);
  }

  /**
   * Add an expense on a specific calendar day; refresh that day's total_spent from DB,
    * then recompute adjusted_amount / carry_over for all days in the month (ordered).
   */
  async addExpense({ year, month, calendarDate, amount, description }) {
    if (!calendarDate) {
      throw new AppError('calendar_date (YYYY-MM-DD) is required', 400);
    }
    const amountVnd = roundMoney(amount);
    if (amount === undefined || amount <= 0 || amountVnd <= 0) {
      throw new AppError('amount must be a positive number', 400);
    }

    assertDateInMonth(calendarDate, year, month);

    const budget = await this.budgetRepo.findByMonthYear(year, month);
    if (!budget) {
      throw new AppError('No budget found for the given year and month', 404);
    }

    const daily = await this.dailyRepo.findByBudgetAndDate(budget.id, calendarDate);
    if (!daily) {
      throw new AppError('calendar_date is outside the budget month or invalid', 404);
    }

    const conn = await this.pool.getConnection();
    try {
      await conn.beginTransaction();

      await conn.execute(
        `INSERT INTO expenses (daily_limit_id, amount, description) VALUES (?, ?, ?)`,
        [daily.id, amountVnd, description ?? null]
      );

      const [sumRows] = await conn.execute(
        `SELECT COALESCE(SUM(amount), 0) AS total FROM expenses WHERE daily_limit_id = ?`,
        [daily.id]
      );
      const raw = sumRows[0]?.total;
      const newTotalSpent = typeof raw === 'string' ? parseFloat(raw) : Number(raw);

      const allDays = await this.dailyRepo.findByBudgetIdOrdered(budget.id);
      const merged = allDays.map((row) =>
        row.id === daily.id ? { ...row, total_spent: newTotalSpent } : row
      );

      const updates = recalcDailyChain(merged);

      for (const u of updates) {
        await conn.execute(
          `UPDATE daily_limits SET carry_over = ?, adjusted_amount = ?, total_spent = ? WHERE id = ?`,
          [u.carryOver, u.adjustedAmount, u.totalSpent, u.id]
        );
      }

      await conn.commit();

      return {
        expenseRecorded: true,
        dailyLimitId: daily.id,
        calendarDate,
        totalSpentForDay: newTotalSpent,
        budgetId: budget.id,
      };
    } catch (e) {
      await conn.rollback();
      throw e;
    } finally {
      conn.release();
    }
  }
}
