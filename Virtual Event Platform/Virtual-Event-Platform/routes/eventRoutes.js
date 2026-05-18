/**
 * Event Routes
 * Handles event creation, management, and retrieval
 */

const express = require('express');
const router = express.Router();
const {
  createEvent,
  getAllEvents,
  getEventById,
  updateEvent,
  deleteEvent,
  getMyEvents,
} = require('../controllers/eventController');
const { verifyToken, verifyOrganizer } = require('../middleware/auth');

/**
 * GET /events
 * Get all events (public endpoint)
 */
router.get('/', getAllEvents);

/**
 * POST /events
 * Create new event (organizer only)
 */
router.post('/', verifyToken, verifyOrganizer, createEvent);

/**
 * GET /events/organizer/my-events
 * Get events created by current user (organizer)
 */
router.get('/organizer/my-events', verifyToken, verifyOrganizer, getMyEvents);

/**
 * GET /events/:id
 * Get specific event by ID (public endpoint)
 */
router.get('/:id', getEventById);

/**
 * PUT /events/:id
 * Update event (organizer only)
 */
router.put('/:id', verifyToken, verifyOrganizer, updateEvent);

/**
 * DELETE /events/:id
 * Delete event (organizer only)
 */
router.delete('/:id', verifyToken, verifyOrganizer, deleteEvent);

module.exports = router;
