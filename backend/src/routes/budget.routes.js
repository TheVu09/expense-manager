import { Router } from 'express';
import { createBudgetController } from '../controllers/budget.controller.js';

/**
 * POST /budget — create monthly budget and daily rows.
 */
export function createBudgetRouter(pool) {
  const router = Router();
  const controller = createBudgetController(pool);

  router.get('/days', (req, res, next) => controller.listDays(req, res, next));
  router.post('/', (req, res, next) => controller.create(req, res, next));

  return router;
}
