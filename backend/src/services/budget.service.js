import { AppError } from '../middleware/errorHandler.js';
import { getDaysInMonth, toCalendarDate } from '../utils/dateHelpers.js';
import { BudgetRepository } from '../repositories/budget.repository.js';
import { DailyLimitRepository } from '../repositories/dailyLimit.repository.js';
import { formatCalendarDateFromDb } from '../utils/dateHelpers.js';
import { buildInitialDailyRows, recalcDailyChain, roundMoney, splitTotalEvenlyVND, toNumber } from './dailyChain.service.js';

/**
 * Application service: create monthly budget and seed one row per calendar day.
 */
export class BudgetService {
  constructor(pool) {
    this.pool = pool;
    this.budgetRepo = new BudgetRepository(pool);
    this.dailyRepo = new DailyLimitRepository(pool);
  }

  /**
   * Create budget for (year, month), split total evenly per day (exact cents),
    * then create daily_limits with base daily amounts.
   */
  async createMonthlyBudget({ totalAmount, month, year }) {
    if (month < 1 || month > 12) {
      throw new AppError('month must be between 1 and 12', 400);
    }
    if (totalAmount <= 0) {
      throw new AppError('total_amount must be positive', 400);
    }

    const existing = await this.budgetRepo.findByMonthYear(year, month);
    if (existing) {
      throw new AppError('Budget already exists for this month and year', 409);
    }

    const daysInMonth = getDaysInMonth(year, month);
    const baseAmounts = splitTotalEvenlyVND(totalAmount, daysInMonth);
    const calendarDates = [];
    for (let d = 1; d <= daysInMonth; d++) {
      calendarDates.push(toCalendarDate(year, month, d));
    }

    const conn = await this.pool.getConnection();
    try {
      await conn.beginTransaction();

      const [ins] = await conn.execute(
        `INSERT INTO budgets (total_amount, month, year) VALUES (?, ?, ?)`,
        [totalAmount, month, year]
      );
      const budgetId = ins.insertId;

      const rows = buildInitialDailyRows(budgetId, year, month, baseAmounts, calendarDates);
      await this.dailyRepo.insertMany(conn, rows);

      await conn.commit();

      return {
        budgetId,
        year,
        month,
        totalAmount,
        daysInMonth,
        /* VND nguyên: min/max base; vài ngày +1đ khi tổng không chia hết cho số ngày */
        perDayBaseMin: Math.min(...baseAmounts),
        perDayBaseMax: Math.max(...baseAmounts),
      };
    } catch (e) {
      await conn.rollback();
      throw e;
    } finally {
      conn.release();
    }
  }

  /**
   * Load all daily_limit rows for a month (for calendar UI).
   */
  async getMonthlyDays(year, month) {
    const budget = await this.budgetRepo.findByMonthYear(year, month);
    if (!budget) {
      throw new AppError('No budget found for the given year and month', 404);
    }

    const rows = await this.dailyRepo.findByBudgetIdOrdered(budget.id);
    const recalced = recalcDailyChain(rows);
    const byId = new Map(recalced.map((u) => [u.id, u]));

    const days = rows.map((row) => {
      const chain = byId.get(row.id);
      const base = roundMoney(toNumber(row.base_amount));
      const spent = chain ? chain.totalSpent : roundMoney(toNumber(row.total_spent));
      const adjusted = chain ? chain.adjustedAmount : base;
      const carryOver = chain ? chain.carryOver : 0;
      const calendarDate = formatCalendarDateFromDb(row.calendar_date);
      return {
        id: row.id,
        calendarDate,
        baseAmount: base,
        adjustedAmount: adjusted,
        carryOver,
        totalSpent: spent,
        remaining: roundMoney(adjusted - spent),
      };
    });

    return {
      budgetId: budget.id,
      year,
      month,
      totalBudget: roundMoney(toNumber(budget.total_amount)),
      days,
    };
  }
}
