const jwt = require('jsonwebtoken');
const AppError = require('./AppError');

/**
 * Signs a short-lived access token.
 * @param {object} payload
 * @returns {string}
 */
const signAccessToken = (payload) =>
  jwt.sign(payload, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '15m',
  });

/**
 * Signs a long-lived refresh token.
 * @param {object} payload
 * @returns {string}
 */
const signRefreshToken = (payload) =>
  jwt.sign(payload, process.env.JWT_REFRESH_SECRET, {
    expiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d',
  });

/**
 * Verifies an access token and returns the decoded payload.
 * @param {string} token
 * @returns {object}
 * @throws {AppError}
 */
const verifyAccessToken = (token) => {
  try {
    return jwt.verify(token, process.env.JWT_SECRET);
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      throw new AppError('Access token expired', 401);
    }
    throw new AppError('Invalid access token', 401);
  }
};

/**
 * Verifies a refresh token and returns the decoded payload.
 * @param {string} token
 * @returns {object}
 * @throws {AppError}
 */
const verifyRefreshToken = (token) => {
  try {
    return jwt.verify(token, process.env.JWT_REFRESH_SECRET);
  } catch (_err) {
    throw new AppError('Invalid or expired refresh token', 401);
  }
};

module.exports = {
  signAccessToken,
  signRefreshToken,
  verifyAccessToken,
  verifyRefreshToken,
};
