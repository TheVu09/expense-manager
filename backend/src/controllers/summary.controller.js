import { SummaryService } from '../services/summary.service.js';
import { AppError } from '../middleware/errorHandler.js';

export function createSummaryController(pool) {
  const service = new SummaryService(pool);

  return {
    async getSummary(req, res, next) {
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

        const data = await service.getMonthlySummary(y, m);
        res.json({ success: true, data });
      } catch (err) {
        next(err);
      }
    },
  };
}
