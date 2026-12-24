/**
 * middleware/errorHandler.js
 * Catches any unhandled errors thrown in route handlers.
 */
export function errorHandler(err, _req, res, next) {
  console.error("[ErrorHandler]", err);
  if (res.headersSent) return next(err);
  const status = err.status ?? 500;
  res.status(status).json({
    error: status < 500 ? "Bad request" : "Internal server error",
  });
}
