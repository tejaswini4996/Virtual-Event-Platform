/**
 * Authentication Routes
 * Handles user registration, login, and profile management
 */

const express = require('express');
const router = express.Router();
const {
  registerUser,
  loginUser,
  getCurrentUser,
  updateUserProfile,
} = require('../controllers/authController');
const { verifyToken } = require('../middleware/auth');

/**
 * POST /register
 * Register a new user
 */
router.post('/register', registerUser);

/**
 * POST /login
 * Login user
 */
router.post('/login', loginUser);

/**
 * GET /profile
 * Get current user profile (requires authentication)
 */
router.get('/profile', verifyToken, getCurrentUser);

/**
 * PUT /profile
 * Update user profile (requires authentication)
 */
router.put('/profile', verifyToken, updateUserProfile);

module.exports = router;
