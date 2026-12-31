import cron from 'node-cron';
import { isDbConnected } from '../config/db.js';
import { checkAllMonitors } from '../services/checker.js';

const EVERY_60_SECONDS = '* * * * *';
let running = false;

export async function runChecks() {
  // Skip this tick if the database is down or the previous run is still going.
  if (running || !isDbConnected()) return;
  running = true;
  try {
    await checkAllMonitors();
  } catch (error) {
    console.error(`[scheduler] ${error.message}`);
  } finally {
    running = false;
  }
}

export const startScheduler = () => cron.schedule(EVERY_60_SECONDS, runChecks);
