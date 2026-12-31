import axios from 'axios';
import { env } from '../config/env.js';
import { HISTORY_LIMIT, Monitor } from '../models/Monitor.js';

// Requests a URL once. Resolves with a result and never rejects.
export async function probe(url, timeoutMs = env.requestTimeoutMs) {
  const startedAt = performance.now();
  let status = 'DOWN';

  try {
    const response = await axios.get(url, {
      timeout: timeoutMs,
      signal: AbortSignal.timeout(timeoutMs), // hard cap, including DNS and connect
      maxRedirects: 0, // judge the URL's own response: a 3xx counts as UP
      responseType: 'stream', // latency = time to response headers
      validateStatus: () => true,
      headers: { 'User-Agent': 'UptimeMonitor/1.0' },
    });
    response.data.destroy(); // the body is not needed
    if (response.status >= 200 && response.status < 400) status = 'UP';
  } catch {
    // DNS failure, refused connection, TLS error or timeout: stays DOWN
  }

  return {
    status,
    responseTime: Math.round(performance.now() - startedAt),
    timestamp: new Date(),
  };
}

// Checks one monitor and stores the result in a single atomic update.
// Resolves with null if the monitor was deleted in the meantime.
export async function checkMonitor(monitor) {
  const result = await probe(monitor.url);

  return Monitor.findByIdAndUpdate(
    monitor._id,
    {
      $set: {
        status: result.status,
        responseTime: result.responseTime,
        lastChecked: result.timestamp,
      },
      $push: { history: { $each: [result], $slice: -HISTORY_LIMIT } },
    },
    { new: true },
  ).lean();
}

// Checks every monitor with a fixed number of parallel workers.
export async function checkAllMonitors() {
  const monitors = await Monitor.find({}, { url: 1 }).lean();
  const queue = [...monitors];

  const worker = async () => {
    while (queue.length > 0) {
      const monitor = queue.shift();
      try {
        await checkMonitor(monitor);
      } catch (error) {
        console.error(`[checker] ${monitor._id}: ${error.message}`);
      }
    }
  };

  await Promise.all(Array.from({ length: Math.min(env.checkConcurrency, queue.length) }, worker));
}
