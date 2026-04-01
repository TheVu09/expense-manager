import { BudgetService } from '../services/budget.service.js';
import { AppError } from '../middleware/errorHandler.js';

/**
 * HTTP layer: parse/validate request and map to BudgetService.
 */
export function createBudgetController(pool) {
  const service = new BudgetService(pool);

  return {
    async create(req, res, next) {
      try {
        const { total_amount: totalAmount, month, year } = req.body ?? {};

        if (totalAmount === undefined || month === undefined || year === undefined) {
          throw new AppError('total_amount, month, and year are required', 400);
        }

        const y = parseInt(year, 10);
        const m = parseInt(month, 10);
        const ta = typeof totalAmount === 'string' ? parseFloat(totalAmount) : Number(totalAmount);

        if (!Number.isFinite(y) || !Number.isFinite(m) || !Number.isFinite(ta)) {
          throw new AppError('total_amount, month, and year must be valid numbers', 400);
        }

        const result = await service.createMonthlyBudget({
          totalAmount: ta,
          month: m,
          year: y,
        });

        res.status(201).json({ success: true, data: result });
      } catch (err) {
        next(err);
      }
    },

    async listDays(req, res, next) {
      try {
        const { year, month } = req.query;
        if (year === undefined || month === undefined) {
          throw new AppError('Query params year and month are required', 400);
        }
        const y = parseInt(year, 10);
        const m = parseInt(month, 10);
        if (!Number.isFinite(y) || !Number.isFinite(m)) {
          throw new AppError('year and month must be valid numbers', 400);
        }
        const data = await service.getMonthlyDays(y, m);
        res.json({ success: true, data });
      } catch (err) {
        next(err);
      }
    },
  };
}
