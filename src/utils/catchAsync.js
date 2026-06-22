/**
 * Eliminates try/catch boilerplate in async route handlers.
 * Any rejected promise is forwarded to Express's error middleware.
 *
 * @param {Function} fn - Async express handler.
 * @returns {Function}
 */
const catchAsync = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

module.exports = catchAsync;
