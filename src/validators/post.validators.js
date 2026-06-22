const { body, query } = require('express-validator');

const createPostRules = [
  body('title').trim().isLength({ min: 3, max: 200 }).withMessage('Title must be 3–200 characters'),
  body('body').trim().notEmpty().withMessage('Post body is required'),
  body('summary').optional().trim().isLength({ max: 500 }),
  body('status').optional().isIn(['draft', 'published']).withMessage('Status must be draft or published'),
  body('tags').optional().isArray().withMessage('Tags must be an array'),
  body('tags.*').optional().isString().trim(),
];

const updatePostRules = [
  body('title').optional().trim().isLength({ min: 3, max: 200 }),
  body('body').optional().trim().notEmpty(),
  body('summary').optional().trim().isLength({ max: 500 }),
  body('status').optional().isIn(['draft', 'published', 'archived']),
  body('tags').optional().isArray(),
];

const listPostsRules = [
  query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer'),
  query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('Limit must be 1–100'),
  query('status').optional().isIn(['draft', 'published', 'archived']),
];

module.exports = { createPostRules, updatePostRules, listPostsRules };
