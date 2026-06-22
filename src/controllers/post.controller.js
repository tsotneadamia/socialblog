const postService = require('../services/post.service');
const catchAsync = require('../utils/catchAsync');

const createPost = catchAsync(async (req, res) => {
  if (req.file) { req.body.coverImageUrl = `/uploads/${req.file.filename}`; }
  const post = await postService.createPost(req.body, req.user.id);
  res.status(201).json({ status: 'success', data: { post } });
});

const listPosts = catchAsync(async (req, res) => {
  const { posts, meta } = await postService.listPosts(req.query, req.user?.id);
  res.status(200).json({ status: 'success', meta, data: { posts } });
});

const getPost = catchAsync(async (req, res) => {
  const post = await postService.getPostBySlug(req.params.slug);
  res.status(200).json({ status: 'success', data: { post } });
});

const updatePost = catchAsync(async (req, res) => {
  if (req.file) { req.body.coverImageUrl = `/uploads/${req.file.filename}`; }
  const post = await postService.updatePost(req.params.id, req.body, req.user);
  res.status(200).json({ status: 'success', data: { post } });
});

const deletePost = catchAsync(async (req, res) => {
  await postService.deletePost(req.params.id, req.user);
  res.status(204).send();
});

const toggleLike = catchAsync(async (req, res) => {
  const result = await postService.toggleLike(req.params.id, req.user.id);
  res.status(200).json({ status: 'success', data: result });
});

const getFeed = catchAsync(async (req, res) => {
  const { posts, meta } = await postService.getFeed(req.user.id, req.query);
  res.status(200).json({ status: 'success', meta, data: { posts } });
});

module.exports = { createPost, listPosts, getPost, updatePost, deletePost, toggleLike, getFeed };
