import { Router } from 'express';
import mongoose from 'mongoose';
import { isDbConnected } from '../config/db.js';
import { Monitor } from '../models/Monitor.js';
import { checkMonitor } from '../services/checker.js';
import { HttpError } from '../middleware/errorHandler.js';
import { normalizeUrl } from '../utils/validateUrl.js';

export const monitorsRouter = Router();

// Fail fast instead of letting Mongoose buffer queries while disconnected.
monitorsRouter.use((req, res, next) => {
  if (!isDbConnected()) throw new HttpError(503, 'Database is unavailable');
  next();
});

monitorsRouter.param('id', (req, res, next, id) => {
  if (!mongoose.isValidObjectId(id)) throw new HttpError(400, 'Invalid monitor id');
  next();
});

monitorsRouter.get('/', async (req, res) => {
  res.json(await Monitor.find().sort({ createdAt: -1 }).lean());
});

monitorsRouter.post('/', async (req, res) => {
  const name = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
  const url = normalizeUrl(req.body?.url);

  if (!name) throw new HttpError(400, 'Service name is required');
  if (name.length > 100) throw new HttpError(400, 'Service name must be 100 characters or fewer');
  if (!url) throw new HttpError(400, 'Enter a valid URL starting with http:// or https://');

  const monitor = await Monitor.create({ name, url });

  // Run the first check now so the new service does not sit in PENDING.
  // If it fails to save, the monitor still exists and the scheduler retries.
  const checked = await checkMonitor(monitor).catch(() => null);
  res.status(201).json(checked ?? monitor);
});

monitorsRouter.delete('/:id', async (req, res) => {
  const deleted = await Monitor.findByIdAndDelete(req.params.id);
  if (!deleted) throw new HttpError(404, 'Monitor not found');
  res.status(204).end();
});

monitorsRouter.post('/:id/ping', async (req, res) => {
  const monitor = await Monitor.findById(req.params.id).lean();
  if (!monitor) throw new HttpError(404, 'Monitor not found');

  const updated = await checkMonitor(monitor);
  if (!updated) throw new HttpError(404, 'Monitor not found');
  res.json(updated);
});
