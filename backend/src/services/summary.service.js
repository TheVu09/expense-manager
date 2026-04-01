import { AppError } from '../middleware/errorHandler.js';
import { BudgetRepository } from '../repositories/budget.repository.js';
import { ExpenseRepository } from '../repositories/expense.repository.js';
import { roundMoney, toNumber } from './dailyChain.service.js';

/**
 * End-of-month (or in-month) summary: totals and debt when spending exceeds the budget.
 */
export class SummaryService {
  constructor(pool) {
    this.pool = pool;
    this.budgetRepo = new BudgetRepository(pool);
    this.expenseRepo = new ExpenseRepository(pool);
  }

  async getMonthlySummary(year, month) {
    const budget = await this.budgetRepo.findByMonthYear(year, month);
    if (!budget) {
      throw new AppError('No budget found for the given year and month', 404);
    }

    const totalBudget = roundMoney(toNumber(budget.total_amount));
    const totalSpent = roundMoney(await this.expenseRepo.sumByBudgetId(budget.id));

    const overBy = roundMoney(totalSpent - totalBudget);
    const debt = overBy > 0 ? overBy : 0;
    const underBudget = overBy < 0 ? roundMoney(-overBy) : 0;

    return {
      budgetId: budget.id,
      year,
      month,
      totalBudget,
      totalSpent,
      /** Positive if you spent more than the monthly total (shown as debt). */
      debt,
      /** Remaining if under budget (informational). */
      remainingIfUnderBudget: underBudget,
      isOverBudget: totalSpent > totalBudget,
    };
  }
}
