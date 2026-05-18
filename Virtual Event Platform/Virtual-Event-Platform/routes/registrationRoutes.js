/**
 * Registration Routes
 * Handles event registrations and participant management
 */

const express = require('express');
const router = express.Router();
const {
  registerForEvent,
  unregisterFromEvent,
  getUserRegistrations,
  getEventParticipants,
  checkEventRegistration,
} = require('../controllers/registrationController');
const { verifyToken, verifyOrganizer } = require('../middleware/auth');

/**
 * POST /events/:eventId/register
 * Register user for event
 */
router.post('/events/:eventId/register', verifyToken, registerForEvent);

/**
 * DELETE /events/:eventId/register
 * Unregister user from event
 */
router.delete('/events/:eventId/register', verifyToken, unregisterFromEvent);

/**
 * GET /my-registrations
 * Get user's event registrations
 */
router.get('/my-registrations', verifyToken, getUserRegistrations);

/**
 * GET /events/:eventId/participants
 * Get event participants (organizer only)
 */
router.get(
  '/events/:eventId/participants',
  verifyToken,
  verifyOrganizer,
  getEventParticipants
);

/**
 * GET /events/:eventId/check-registration
 * Check if user is registered for event
 */
router.get(
  '/events/:eventId/check-registration',
  verifyToken,
  checkEventRegistration
);

module.exports = router;
