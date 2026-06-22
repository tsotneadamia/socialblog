/**
 * Operational error with an HTTP status code.
 * Distinguishes known API errors from unexpected programmer errors.
 */
class AppError extends Error {
  /**
   * @param {string} message - Human-readable description.
   * @param {number} statusCode - HTTP status code to send.
   */
  constructor(message, statusCode) {
    super(message);
    this.statusCode = statusCode;
    this.status = String(statusCode).startsWith('4') ? 'fail' : 'error';
    this.isOperational = true;
    Error.captureStackTrace(this, this.constructor);
  }
}

module.exports = AppError;
