const authService = require('../services/auth.service');
const catchAsync = require('../utils/catchAsync');

const register = catchAsync(async (req, res) => {
  const result = await authService.register(req.body);
  res.status(201).json({ status: 'success', data: result });
});

const login = catchAsync(async (req, res) => {
  const result = await authService.login(req.body);
  res.status(200).json({ status: 'success', data: result });
});

const refresh = catchAsync(async (req, res) => {
  const result = await authService.refreshTokens(req.body.refreshToken);
  res.status(200).json({ status: 'success', data: result });
});

const logout = catchAsync(async (req, res) => {
  await authService.logout(req.user.id);
  res.status(204).send();
});

const me = catchAsync(async (req, res) => {
  res.status(200).json({ status: 'success', data: { user: req.user.toPublicJSON() } });
});

module.exports = { register, login, refresh, logout, me };
