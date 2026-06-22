const router = require('express').Router();
const ctrl = require('../controllers/comment.controller');
const { authenticate } = require('../middleware/authenticate');

// Delete a comment by its own ID (author / admin)
router.delete('/:id', authenticate, ctrl.deleteComment);

module.exports = router;
