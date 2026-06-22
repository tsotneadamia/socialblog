const commentService = require('../services/comment.service');
const catchAsync = require('../utils/catchAsync');

const createComment = catchAsync(async (req, res) => {
  const comment = await commentService.createComment(req.params.postId, req.user.id, req.body);
  res.status(201).json({ status: 'success', data: { comment } });
});

const getComments = catchAsync(async (req, res) => {
  const { comments, meta } = await commentService.getComments(req.params.postId, req.query);
  res.status(200).json({ status: 'success', meta, data: { comments } });
});

const deleteComment = catchAsync(async (req, res) => {
  await commentService.deleteComment(req.params.id, req.user);
  res.status(204).send();
});

module.exports = { createComment, getComments, deleteComment };
