import cors from 'cors';
import express from 'express';
import { env } from './config/env.js';
import { errorHandler, notFound } from './middleware/errorHandler.js';
import { healthRouter } from './routes/health.js';
import { monitorsRouter } from './routes/monitors.js';

export const app = express();

app.disable('x-powered-by');
app.use(cors({ origin: env.clientOrigins }));
app.use(express.json({ limit: '10kb' }));

app.use('/api/health', healthRouter);
app.use('/api/monitors', monitorsRouter);

app.use(notFound);
app.use(errorHandler);
