import { Router } from 'express';
import { createSummaryController } from '../controllers/summary.controller.js';

/**
 * GET /summary?year=&month=
 */
export function createSummaryRouter(pool) {
  const router = Router();
  const controller = createSummaryController(pool);

  router.get('/', (req, res, next) => controller.getSummary(req, res, next));

  return router;
}
