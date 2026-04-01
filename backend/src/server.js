import { createApp } from './app.js';
import { env } from './config/env.js';
import { pingDatabase } from './config/database.js';

async function main() {
  await pingDatabase();
  const app = createApp();
  app.listen(env.port, () => {
    console.log(`expense-manager listening on port ${env.port} (${env.nodeEnv})`);
  });
}

main().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
