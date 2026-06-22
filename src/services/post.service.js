const { Op } = require('sequelize');
const { Post, User, Tag, Like, sequelize } = require('../models');
const AppError = require('../utils/AppError');
const { getPagination, getPaginationMeta } = require('../utils/pagination');

/** Converts a post title into a URL-safe slug. */
const toSlug = (title) =>
  title
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-');

/** Finds or creates tags by name, returning their model instances. */
const resolveTags = async (tagNames) => {
  return Promise.all(
    tagNames.map((name) => {
      const slug = toSlug(name);
      return Tag.findOrCreate({ where: { slug }, defaults: { name: name.trim(), slug } });
    })
  ).then((results) => results.map(([tag]) => tag));
};

/**
 * Creates a new post.
 * @param {object} data
 * @param {string} authorId
 * @returns {Post}
 */
const createPost = async (data, authorId) => {
  const { title, body, summary, status = 'draft', tags = [], coverImageUrl } = data;

  let slug = toSlug(title);
  // Ensure slug uniqueness
  const existing = await Post.count({ where: { slug: { [Op.like]: `${slug}%` } } });
  if (existing > 0) {
    slug = `${slug}-${Date.now()}`;
  }

  const post = await Post.create({
    title, body, summary, status, coverImageUrl,
    slug, authorId,
    publishedAt: status === 'published' ? new Date() : null,
  });

  if (tags.length > 0) {
    const tagInstances = await resolveTags(tags);
    await post.setTags(tagInstances);
  }

  return getPostById(post.id);
};

/**
 * Returns a paginated list of posts with optional filters.
 * @param {object} query - Express req.query
 * @param {string|null} requesterId - ID of the authenticated user (or null)
 */
const listPosts = async (query, requesterId = null) => {
  const { limit, offset, page } = getPagination(query);
  const { search, authorId, tag, status } = query;

  const where = {};

  // Public users only see published posts
  if (!requesterId || status !== 'draft') {
    where.status = status || 'published';
  }

  if (authorId) { where.authorId = authorId; }

  if (search) {
    where[Op.or] = [
      { title: { [Op.iLike]: `%${search}%` } },
      { body: { [Op.iLike]: `%${search}%` } },
    ];
  }

  const include = [
    { model: User, as: 'author', attributes: ['id', 'username', 'avatarUrl'] },
    { model: Tag, as: 'tags', attributes: ['id', 'name', 'slug'], through: { attributes: [] } },
  ];

  if (tag) {
    include[1].where = { slug: tag };
    include[1].required = true;
  }

  const { rows: posts, count: total } = await Post.findAndCountAll({
    where,
    include,
    limit,
    offset,
    order: [['createdAt', 'DESC']],
    distinct: true,
  });

  return { posts, meta: getPaginationMeta(total, page, limit) };
};

/**
 * Returns a single post by ID, with author and tags.
 * @param {string} id
 * @returns {Post}
 */
const getPostById = async (id) => {
  const post = await Post.findByPk(id, {
    include: [
      { model: User, as: 'author', attributes: ['id', 'username', 'avatarUrl', 'bio'] },
      { model: Tag, as: 'tags', attributes: ['id', 'name', 'slug'], through: { attributes: [] } },
    ],
  });
  if (!post) {
    throw new AppError('Post not found.', 404);
  }
  return post;
};

/**
 * Returns a single published post by slug, incrementing its view count.
 * @param {string} slug
 * @returns {Post}
 */
const getPostBySlug = async (slug) => {
  const post = await Post.findOne({
    where: { slug, status: 'published' },
    include: [
      { model: User, as: 'author', attributes: ['id', 'username', 'avatarUrl', 'bio'] },
      { model: Tag, as: 'tags', attributes: ['id', 'name', 'slug'], through: { attributes: [] } },
    ],
  });
  if (!post) {
    throw new AppError('Post not found.', 404);
  }
  await post.increment('viewsCount');
  return post;
};

/**
 * Updates a post. Only the author or an admin may do so.
 * @param {string} id
 * @param {object} data
 * @param {object} requester - req.user
 * @returns {Post}
 */
const updatePost = async (id, data, requester) => {
  const post = await getPostById(id);

  if (post.authorId !== requester.id && requester.role !== 'admin') {
    throw new AppError('You are not authorised to edit this post.', 403);
  }

  const { tags, ...fields } = data;

  if (fields.status === 'published' && !post.publishedAt) {
    fields.publishedAt = new Date();
  }

  await post.update(fields);

  if (tags !== undefined) {
    const tagInstances = await resolveTags(tags);
    await post.setTags(tagInstances);
  }

  return getPostById(id);
};

/**
 * Deletes a post.
 * @param {string} id
 * @param {object} requester
 */
const deletePost = async (id, requester) => {
  const post = await getPostById(id);

  if (post.authorId !== requester.id && requester.role !== 'admin') {
    throw new AppError('You are not authorised to delete this post.', 403);
  }

  await post.destroy();
};

/**
 * Toggles a like on a post. Returns the new like state.
 * @param {string} postId
 * @param {string} userId
 * @returns {{ liked: boolean, likesCount: number }}
 */
const toggleLike = async (postId, userId) => {
  const post = await Post.findByPk(postId);
  if (!post) { throw new AppError('Post not found.', 404); }

  const [like, created] = await Like.findOrCreate({ where: { postId, userId } });

  if (!created) {
    await like.destroy();
    await post.decrement('likesCount');
    await post.reload();
    return { liked: false, likesCount: post.likesCount };
  }

  await post.increment('likesCount');
  await post.reload();
  return { liked: true, likesCount: post.likesCount };
};

/**
 * Returns the personalised feed for a user (posts from people they follow).
 * @param {string} userId
 * @param {object} query
 */
const getFeed = async (userId, query) => {
  const { limit, offset, page } = getPagination(query);

  const feedPosts = await sequelize.query(
    `SELECT p.*
     FROM posts p
     INNER JOIN follows f ON f."followingId" = p."authorId"
     WHERE f."followerId" = :userId
       AND p.status = 'published'
     ORDER BY p."createdAt" DESC
     LIMIT :limit OFFSET :offset`,
    {
      replacements: { userId, limit, offset },
      model: Post,
      mapToModel: true,
    }
  );

  const [{ count }] = await sequelize.query(
    `SELECT COUNT(*) as count
     FROM posts p
     INNER JOIN follows f ON f."followingId" = p."authorId"
     WHERE f."followerId" = :userId AND p.status = 'published'`,
    { replacements: { userId }, type: sequelize.QueryTypes.SELECT }
  );

  return { posts: feedPosts, meta: getPaginationMeta(parseInt(count, 10), page, limit) };
};

module.exports = { createPost, listPosts, getPostById, getPostBySlug, updatePost, deletePost, toggleLike, getFeed };
