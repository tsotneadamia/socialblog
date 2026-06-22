const { verifyAccessToken } = require('../utils/jwt');
const { User } = require('../models');
const AppError = require('../utils/AppError');
const catchAsync = require('../utils/catchAsync');

/**
 * Validates the Bearer token in the Authorization header and attaches
 * the authenticated user to req.user.
 */
const authenticate = catchAsync(async (req, _res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    throw new AppError('Authentication required. Please provide a Bearer token.', 401);
  }

  const token = authHeader.split(' ')[1];
  const decoded = verifyAccessToken(token);

  const user = await User.findByPk(decoded.id);
  if (!user) {
    throw new AppError('The user belonging to this token no longer exists.', 401);
  }
  if (!user.isActive) {
    throw new AppError('Your account has been deactivated.', 403);
  }

  req.user = user;
  next();
});

/**
 * Restricts access to users with one of the given roles.
 * Must be used after `authenticate`.
 *
 * @param {...string} roles
 * @returns {Function}
 */
const authorize = (...roles) =>
  (req, _res, next) => {
    if (!roles.includes(req.user.role)) {
      return next(new AppError('You do not have permission to perform this action.', 403));
    }
    next();
  };

/**
 * Same as `authenticate` but does not throw if no token is provided.
 * Populates req.user when a valid token is present.
 */
const optionalAuth = catchAsync(async (req, _res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return next();
  }
  try {
    const token = authHeader.split(' ')[1];
    const decoded = verifyAccessToken(token);
    const user = await User.findByPk(decoded.id);
    if (user && user.isActive) {
      req.user = user;
    }
  } catch (_err) {
    // Silently ignore invalid tokens for optional auth
  }
  next();
});

module.exports = { authenticate, authorize, optionalAuth };
