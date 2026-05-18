/**
 * Authentication Middleware
 * Verifies JWT tokens and extracts user information from requests
 */

const jwt = require('jsonwebtoken');

/**
 * Verify JWT Token
 * @param {object} req - Express request object
 * @param {object} res - Express response object
 * @param {function} next - Express next middleware function
 */
const verifyToken = (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(' ')[1]; // "Bearer <token>"

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'No token provided. Please authenticate.',
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: 'Invalid or expired token',
      error: error.message,
    });
  }
};

/**
 * Verify User is Event Organizer
 * @param {object} req - Express request object
 * @param {object} res - Express response object
 * @param {function} next - Express next middleware function
 */
const verifyOrganizer = (req, res, next) => {
  try {
    if (req.user.role !== 'organizer') {
      return res.status(403).json({
        success: false,
        message: 'Access denied. Only event organizers can perform this action.',
      });
    }
    next();
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Error verifying organizer status',
      error: error.message,
    });
  }
};

/**
 * Optional Token Verification (doesn't fail if no token)
 * @param {object} req - Express request object
 * @param {object} res - Express response object
 * @param {function} next - Express next middleware function
 */
const optionalVerifyToken = (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];

    if (token) {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      req.user = decoded;
    }
    next();
  } catch (error) {
    // Continue without user data if token is invalid
    next();
  }
};

module.exports = {
  verifyToken,
  verifyOrganizer,
  optionalVerifyToken,
};
