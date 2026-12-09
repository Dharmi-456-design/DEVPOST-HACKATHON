import { env } from '../config/env.js';

export function notFoundHandler(req, res) {
  res.status(404).json({
    success: false,
    error: `Route not found: ${req.method} ${req.originalUrl}`,
  });
}

export function errorHandler(err, req, res, _next) {
  const statusCode = err.statusCode || 500;
  const message = statusCode >= 500 && env.nodeEnv === 'production'
    ? 'An internal server error occurred.'
    : err.message || 'Internal server error';

  if (env.nodeEnv !== 'production') {
    console.error('[Error]', err);
  }

  res.status(statusCode).json({
    success: false,
    error: message,
  });
}
