import { Router } from 'express';
import { getDbState } from '../config/db.js';

export const healthRouter = Router();

healthRouter.get('/', (req, res) => {
  res.json({ status: 'ok', uptime: process.uptime(), dbState: getDbState() });
});
