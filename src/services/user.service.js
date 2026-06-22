const { User, Follow } = require('../models');
const AppError = require('../utils/AppError');
const { getPagination, getPaginationMeta } = require('../utils/pagination');

/**
 * Returns a public user profile by username.
 * @param {string} username
 * @returns {object}
 */
const getProfile = async (username) => {
  const user = await User.findOne({
    where: { username },
    attributes: ['id', 'username', 'bio', 'avatarUrl', 'createdAt'],
  });
  if (!user) { throw new AppError('User not found.', 404); }

  const [followersCount, followingCount] = await Promise.all([
    Follow.count({ where: { followingId: user.id } }),
    Follow.count({ where: { followerId: user.id } }),
  ]);

  return { ...user.toJSON(), followersCount, followingCount };
};

/**
 * Updates the authenticated user's own profile.
 * @param {string} userId
 * @param {{ bio, avatarUrl }} data
 * @returns {object}
 */
const updateProfile = async (userId, data) => {
  const user = await User.findByPk(userId);
  if (!user) { throw new AppError('User not found.', 404); }

  const allowed = ['bio', 'avatarUrl'];
  const updates = Object.fromEntries(
    Object.entries(data).filter(([k]) => allowed.includes(k))
  );

  await user.update(updates);
  return user.toPublicJSON();
};

/**
 * Returns a paginated list of a user's followers.
 * @param {string} userId
 * @param {object} query
 */
const getFollowers = async (userId, query) => {
  const { limit, offset, page } = getPagination(query);

  const user = await User.findByPk(userId);
  if (!user) { throw new AppError('User not found.', 404); }

  const { rows: followers, count: total } = await User.findAndCountAll({
    include: [{ model: User, as: 'following', where: { id: userId }, attributes: [], through: { attributes: [] } }],
    attributes: ['id', 'username', 'bio', 'avatarUrl'],
    limit, offset,
  });

  return { followers, meta: getPaginationMeta(total, page, limit) };
};

/**
 * Returns a paginated list of users that a given user is following.
 * @param {string} userId
 * @param {object} query
 */
const getFollowing = async (userId, query) => {
  const { limit, offset, page } = getPagination(query);

  const user = await User.findByPk(userId);
  if (!user) { throw new AppError('User not found.', 404); }

  const { rows: following, count: total } = await User.findAndCountAll({
    include: [{ model: User, as: 'followers', where: { id: userId }, attributes: [], through: { attributes: [] } }],
    attributes: ['id', 'username', 'bio', 'avatarUrl'],
    limit, offset,
  });

  return { following, meta: getPaginationMeta(total, page, limit) };
};

/**
 * Toggles a follow relationship. Returns the new follow state.
 * @param {string} followerId
 * @param {string} targetUsername
 * @returns {{ following: boolean }}
 */
const toggleFollow = async (followerId, targetUsername) => {
  const target = await User.findOne({ where: { username: targetUsername } });
  if (!target) { throw new AppError('User not found.', 404); }
  if (target.id === followerId) { throw new AppError('You cannot follow yourself.', 400); }

  const [follow, created] = await Follow.findOrCreate({
    where: { followerId, followingId: target.id },
  });

  if (!created) {
    await follow.destroy();
    return { following: false };
  }

  return { following: true };
};

module.exports = { getProfile, updateProfile, getFollowers, getFollowing, toggleFollow };
