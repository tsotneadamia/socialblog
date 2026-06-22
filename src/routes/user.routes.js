const router = require('express').Router();
const ctrl = require('../controllers/user.controller');
const { authenticate } = require('../middleware/authenticate');
const upload = require('../middleware/upload');

// Profile
router.get('/:username', ctrl.getProfile);
router.patch('/me/profile', authenticate, upload.single('avatar'), ctrl.updateProfile);

// Follow / unfollow
router.post('/:username/follow', authenticate, ctrl.toggleFollow);

// Followers / following lists
router.get('/:username/followers', ctrl.getFollowers);
router.get('/:username/following', ctrl.getFollowing);

module.exports = router;
