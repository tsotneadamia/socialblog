const userService = require('../services/user.service');
const catchAsync = require('../utils/catchAsync');

const getProfile = catchAsync(async (req, res) => {
  const profile = await userService.getProfile(req.params.username);
  res.status(200).json({ status: 'success', data: { profile } });
});

const updateProfile = catchAsync(async (req, res) => {
  if (req.file) { req.body.avatarUrl = `/uploads/${req.file.filename}`; }
  const user = await userService.updateProfile(req.user.id, req.body);
  res.status(200).json({ status: 'success', data: { user } });
});

const getFollowers = catchAsync(async (req, res) => {
  const user = await require('../models').User.findOne({ where: { username: req.params.username } });
  const { followers, meta } = await userService.getFollowers(user.id, req.query);
  res.status(200).json({ status: 'success', meta, data: { followers } });
});

const getFollowing = catchAsync(async (req, res) => {
  const user = await require('../models').User.findOne({ where: { username: req.params.username } });
  const { following, meta } = await userService.getFollowing(user.id, req.query);
  res.status(200).json({ status: 'success', meta, data: { following } });
});

const toggleFollow = catchAsync(async (req, res) => {
  const result = await userService.toggleFollow(req.user.id, req.params.username);
  res.status(200).json({ status: 'success', data: result });
});

module.exports = { getProfile, updateProfile, getFollowers, getFollowing, toggleFollow };
