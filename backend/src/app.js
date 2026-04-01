import express from 'express';
import cors from 'cors';
import { pool } from './config/database.js';
import { createRootRouter } from './routes/index.js';
import { errorHandler } from './middleware/errorHandler.js';

/**
 * Express application factory (no listen — used by server.js and tests).
 */
export function createApp() {
  const app = express();

  app.use(cors());
  app.use(express.json());

  app.use('/', createRootRouter(pool));

  app.use((req, res) => {
    res.status(404).json({ success: false, error: 'Not found' });
  });

  app.use(errorHandler);

  return app;
}
