const router = require('express').Router();
const ctrl = require('../controllers/post.controller');
const commentCtrl = require('../controllers/comment.controller');
const { authenticate, optionalAuth } = require('../middleware/authenticate');
const upload = require('../middleware/upload');
const validate = require('../middleware/validate');
const { createPostRules, updatePostRules, listPostsRules } = require('../validators/post.validators');
const { body } = require('express-validator');

// Feed (auth required)
router.get('/feed', authenticate, ctrl.getFeed);

// Post collection
router
  .route('/')
  .get(optionalAuth, listPostsRules, validate, ctrl.listPosts)
  .post(authenticate, upload.single('coverImage'), createPostRules, validate, ctrl.createPost);

// Single post by slug (public read)
router.get('/slug/:slug', optionalAuth, ctrl.getPost);

// Single post by ID (author / admin write)
router
  .route('/:id')
  .patch(authenticate, upload.single('coverImage'), updatePostRules, validate, ctrl.updatePost)
  .delete(authenticate, ctrl.deletePost);

// Likes
router.post('/:id/like', authenticate, ctrl.toggleLike);

// Comments on a post
router
  .route('/:postId/comments')
  .get(ctrl.getComments ? commentCtrl.getComments : commentCtrl.getComments)
  .post(
    authenticate,
    [body('body').trim().notEmpty().withMessage('Comment body is required')],
    validate,
    commentCtrl.createComment
  );

module.exports = router;
