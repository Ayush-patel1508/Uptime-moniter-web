export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

export function notFound(req, res) {
  res.status(404).json({ error: 'Route not found' });
}

// Express recognises error handlers by their four arguments.
export function errorHandler(error, req, res, next) {
  if (res.headersSent) return next(error);

  const status = error.status ?? (error.name === 'ValidationError' ? 400 : 500);
  if (status >= 500) console.error(error);

  const message = status === 500 ? 'Internal server error' : error.message;
  res.status(status).json({ error: message });
}
