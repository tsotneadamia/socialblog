const { ValidationError, UniqueConstraintError } = require('sequelize');
const AppError = require('../utils/AppError');
const logger = require('../config/logger');

/** Formats Sequelize validation errors into a user-friendly object. */
const handleSequelizeValidation = (err) => {
  const errors = err.errors.map((e) => ({ field: e.path, message: e.message }));
  return new AppError(`Validation failed: ${errors.map((e) => e.message).join(', ')}`, 400);
};

/** Converts a Sequelize unique-constraint failure into a 409. */
const handleUniqueConstraint = (err) => {
  const field = err.errors[0]?.path;
  return new AppError(`A record with that ${field} already exists.`, 409);
};

/** Converts a JWT error to an AppError. */
const handleJWT = () => new AppError('Invalid token. Please log in again.', 401);
const handleJWTExpired = () => new AppError('Your token has expired. Please log in again.', 401);

const sendDevError = (err, res) => {
  res.status(err.statusCode).json({
    status: err.status,
    error: err,
    message: err.message,
    stack: err.stack,
  });
};

const sendProdError = (err, res) => {
  if (err.isOperational) {
    res.status(err.statusCode).json({ status: err.status, message: err.message });
  } else {
    logger.error('UNHANDLED ERROR', err);
    res.status(500).json({ status: 'error', message: 'Something went wrong.' });
  }
};

// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, _next) => {
  err.statusCode = err.statusCode || 500;
  err.status = err.status || 'error';

  if (process.env.NODE_ENV === 'development') {
    logger.error(err);
    return sendDevError(err, res);
  }

  let error = Object.assign(Object.create(Object.getPrototypeOf(err)), err);

  if (error instanceof ValidationError) { error = handleSequelizeValidation(error); }
  if (error instanceof UniqueConstraintError) { error = handleUniqueConstraint(error); }
  if (error.name === 'JsonWebTokenError') { error = handleJWT(); }
  if (error.name === 'TokenExpiredError') { error = handleJWTExpired(); }

  sendProdError(error, res);
};

module.exports = errorHandler;
