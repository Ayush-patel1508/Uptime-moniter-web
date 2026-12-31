import 'dotenv/config';

const positiveInt = (value, fallback) => {
  const parsed = Number.parseInt(value, 10);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : fallback;
};

// CLIENT_URL may be a single origin or a comma-separated list of origins.
const parseOrigins = (value) =>
  value
    .split(',')
    .map((origin) => origin.trim().replace(/\/+$/, ''))
    .filter(Boolean);

export const env = Object.freeze({
  port: positiveInt(process.env.PORT, 5000),
  mongoUri: process.env.MONGO_URI || 'mongodb://localhost:27017/uptime_monitor',
  clientOrigins: parseOrigins(process.env.CLIENT_URL || 'http://localhost:5173'),
  requestTimeoutMs: positiveInt(process.env.REQUEST_TIMEOUT_MS, 10_000),
  checkConcurrency: positiveInt(process.env.CHECK_CONCURRENCY, 10),
});
