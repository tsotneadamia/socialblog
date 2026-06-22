const router = require('express').Router();
const ctrl = require('../controllers/auth.controller');
const { authenticate } = require('../middleware/authenticate');
const validate = require('../middleware/validate');
const { registerRules, loginRules, refreshRules } = require('../validators/auth.validators');

/**
 * @route   POST /api/v1/auth/register
 * @desc    Create a new account
 * @access  Public
 */
router.post('/register', registerRules, validate, ctrl.register);

/**
 * @route   POST /api/v1/auth/login
 * @desc    Authenticate and receive tokens
 * @access  Public
 */
router.post('/login', loginRules, validate, ctrl.login);

/**
 * @route   POST /api/v1/auth/refresh
 * @desc    Get a new access token using a refresh token
 * @access  Public
 */
router.post('/refresh', refreshRules, validate, ctrl.refresh);

/**
 * @route   POST /api/v1/auth/logout
 * @desc    Revoke the current refresh token
 * @access  Private
 */
router.post('/logout', authenticate, ctrl.logout);

/**
 * @route   GET /api/v1/auth/me
 * @desc    Get the currently authenticated user
 * @access  Private
 */
router.get('/me', authenticate, ctrl.me);

module.exports = router;
