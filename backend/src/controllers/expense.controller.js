import { ExpenseService } from '../services/expense.service.js';
import { AppError } from '../middleware/errorHandler.js';

export function createExpenseController(pool) {
  const service = new ExpenseService(pool);

  return {
    async create(req, res, next) {
      try {
        const { year, month, calendar_date: calendarDate, amount, description } = req.body ?? {};

        if (year === undefined || month === undefined) {
          throw new AppError('year and month are required', 400);
        }

        const y = parseInt(year, 10);
        const m = parseInt(month, 10);
        const amt = typeof amount === 'string' ? parseFloat(amount) : Number(amount);

        if (!Number.isFinite(y) || !Number.isFinite(m)) {
          throw new AppError('year and month must be valid numbers', 400);
        }

        const result = await service.addExpense({
          year: y,
          month: m,
          calendarDate,
          amount: amt,
          description,
        });

        res.status(201).json({ success: true, data: result });
      } catch (err) {
        next(err);
      }
    },
  };
}
