import { app } from './app.js';
import { connectDb, disconnectDb } from './config/db.js';
import { env } from './config/env.js';
import { runChecks, startScheduler } from './jobs/scheduler.js';

const server = app.listen(env.port, (error) => {
  if (error) {
    console.error(`[server] failed to start: ${error.message}`);
    process.exit(1);
  }
  console.log(`[server] listening on port ${env.port}`);
});

const task = startScheduler();
connectDb(env.mongoUri).then(runChecks);

async function shutdown(signal) {
  console.log(`[server] ${signal} received, shutting down`);
  setTimeout(() => process.exit(1), 10_000).unref(); // don't hang forever
  await task.stop();
  server.close(async () => {
    await disconnectDb();
    process.exit(0);
  });
}

process.once('SIGINT', () => shutdown('SIGINT'));
process.once('SIGTERM', () => shutdown('SIGTERM'));
