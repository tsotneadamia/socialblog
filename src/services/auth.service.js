const { User } = require('../models');
const AppError = require('../utils/AppError');
const { signAccessToken, signRefreshToken, verifyRefreshToken } = require('../utils/jwt');

/**
 * Registers a new user account.
 * @param {{ username, email, password }} data
 * @returns {{ user, accessToken, refreshToken }}
 */
const register = async ({ username, email, password }) => {
  const existing = await User.unscoped().findOne({ where: { email } });
  if (existing) {
    throw new AppError('An account with that email already exists.', 409);
  }

  const passwordHash = await User.hashPassword(password);
  const user = await User.create({ username, email, passwordHash });

  const payload = { id: user.id, role: user.role };
  const accessToken = signAccessToken(payload);
  const refreshToken = signRefreshToken(payload);

  await user.update({ refreshToken });

  return { user: user.toPublicJSON(), accessToken, refreshToken };
};

/**
 * Authenticates a user with email and password.
 * @param {{ email, password }} data
 * @returns {{ user, accessToken, refreshToken }}
 */
const login = async ({ email, password }) => {
  const user = await User.unscoped().findOne({ where: { email } });
  if (!user) {
    throw new AppError('Invalid email or password.', 401);
  }
  if (!user.isActive) {
    throw new AppError('Your account has been deactivated.', 403);
  }

  const isMatch = await user.comparePassword(password, user.passwordHash);
  if (!isMatch) {
    throw new AppError('Invalid email or password.', 401);
  }

  const payload = { id: user.id, role: user.role };
  const accessToken = signAccessToken(payload);
  const refreshToken = signRefreshToken(payload);

  await user.update({ refreshToken });

  return { user: user.toPublicJSON(), accessToken, refreshToken };
};

/**
 * Issues a new access token using a valid refresh token.
 * @param {string} token
 * @returns {{ accessToken, refreshToken }}
 */
const refreshTokens = async (token) => {
  const decoded = verifyRefreshToken(token);

  const user = await User.unscoped().findByPk(decoded.id);
  if (!user || user.refreshToken !== token) {
    throw new AppError('Refresh token is invalid or has been revoked.', 401);
  }

  const payload = { id: user.id, role: user.role };
  const accessToken = signAccessToken(payload);
  const newRefreshToken = signRefreshToken(payload);

  await user.update({ refreshToken: newRefreshToken });

  return { accessToken, refreshToken: newRefreshToken };
};

/**
 * Revokes the user's refresh token (logout).
 * @param {string} userId
 */
const logout = async (userId) => {
  await User.update({ refreshToken: null }, { where: { id: userId } });
};

module.exports = { register, login, refreshTokens, logout };
