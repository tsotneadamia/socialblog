const { Comment, User, Post } = require('../models');
const AppError = require('../utils/AppError');
const { getPagination, getPaginationMeta } = require('../utils/pagination');

/**
 * Creates a top-level comment or a reply on a post.
 * @param {string} postId
 * @param {string} authorId
 * @param {{ body, parentId }} data
 * @returns {Comment}
 */
const createComment = async (postId, authorId, { body, parentId = null }) => {
  const post = await Post.findByPk(postId);
  if (!post) { throw new AppError('Post not found.', 404); }

  if (parentId) {
    const parent = await Comment.findOne({ where: { id: parentId, postId } });
    if (!parent) { throw new AppError('Parent comment not found on this post.', 404); }
    if (parent.parentId) { throw new AppError('Replies cannot be nested more than one level.', 400); }
  }

  const comment = await Comment.create({ body, postId, authorId, parentId });
  await post.increment('commentsCount');

  return Comment.findByPk(comment.id, {
    include: [{ model: User, as: 'author', attributes: ['id', 'username', 'avatarUrl'] }],
  });
};

/**
 * Returns paginated top-level comments for a post, each with their replies.
 * @param {string} postId
 * @param {object} query
 */
const getComments = async (postId, query) => {
  const { limit, offset, page } = getPagination(query);

  const post = await Post.findByPk(postId);
  if (!post) { throw new AppError('Post not found.', 404); }

  const { rows: comments, count: total } = await Comment.findAndCountAll({
    where: { postId, parentId: null },
    include: [
      { model: User, as: 'author', attributes: ['id', 'username', 'avatarUrl'] },
      {
        model: Comment, as: 'replies',
        include: [{ model: User, as: 'author', attributes: ['id', 'username', 'avatarUrl'] }],
        order: [['createdAt', 'ASC']],
      },
    ],
    order: [['createdAt', 'DESC']],
    limit, offset,
    distinct: true,
  });

  return { comments, meta: getPaginationMeta(total, page, limit) };
};

/**
 * Deletes a comment. Author or admin only.
 * @param {string} commentId
 * @param {object} requester
 */
const deleteComment = async (commentId, requester) => {
  const comment = await Comment.findByPk(commentId);
  if (!comment) { throw new AppError('Comment not found.', 404); }

  if (comment.authorId !== requester.id && requester.role !== 'admin') {
    throw new AppError('You are not authorised to delete this comment.', 403);
  }

  const post = await Post.findByPk(comment.postId);
  await comment.destroy();
  if (post) { await post.decrement('commentsCount'); }
};

module.exports = { createComment, getComments, deleteComment };
