import { Router } from 'express';
import { createBudgetRouter } from './budget.routes.js';
import { createExpenseRouter } from './expense.routes.js';
import { createSummaryRouter } from './summary.routes.js';
import { pingDatabase } from '../config/database.js';

/**
 * Mount versionless API routes (add /api/v1 later if needed).
 */
export function createRootRouter(pool) {
  const router = Router();

  router.get('/health', async (req, res, next) => {
    try {
      await pingDatabase();
      res.json({ success: true, status: 'ok' });
    } catch (e) {
      next(e);
    }
  });

  router.use('/budget', createBudgetRouter(pool));
  router.use('/expense', createExpenseRouter(pool));
  router.use('/summary', createSummaryRouter(pool));

  return router;
}
