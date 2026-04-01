import { Router } from 'express';
import { createExpenseController } from '../controllers/expense.controller.js';

/**
 * POST /expense — add expense and recalculate daily chain.
 */
export function createExpenseRouter(pool) {
  const router = Router();
  const controller = createExpenseController(pool);

  router.post('/', (req, res, next) => controller.create(req, res, next));

  return router;
}
