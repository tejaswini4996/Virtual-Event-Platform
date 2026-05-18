/**
 * Event Controller
 * Handles event creation, updates, deletion, and retrieval
 */

const { v4: uuidv4 } = require('uuid');
const store = require('../config/database');
const { sendEventUpdateEmail } = require('../config/emailService');

/**
 * Create New Event
 * POST /events
 * Only organizers can create events
 */
const createEvent = async (req, res) => {
  try {
    const { title, description, date, time, location, capacity, category } =
      req.body;

    // Input validation
    if (!title || !description || !date || !time || !location || !capacity) {
      return res.status(400).json({
        success: false,
        message:
          'Please provide all required fields: title, description, date, time, location, capacity',
      });
    }

    // Validate date format (YYYY-MM-DD)
    const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
    if (!dateRegex.test(date)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid date format. Use YYYY-MM-DD',
      });
    }

    // Validate time format (HH:MM)
    const timeRegex = /^\d{2}:\d{2}$/;
    if (!timeRegex.test(time)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid time format. Use HH:MM',
      });
    }

    // Validate capacity is a positive number
    if (isNaN(capacity) || capacity <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Capacity must be a positive number',
      });
    }

    // Create new event
    const newEvent = {
      id: uuidv4(),
      title,
      description,
      date,
      time,
      location,
      capacity: parseInt(capacity),
      category: category || 'General',
      organizerId: req.user.id,
      createdAt: new Date(),
      updatedAt: new Date(),
      participants: [],
      status: 'upcoming',
    };

    // Store event in memory
    store.events.push(newEvent);

    return res.status(201).json({
      success: true,
      message: 'Event created successfully',
      data: newEvent,
    });
  } catch (error) {
    console.error('Error creating event:', error);
    return res.status(500).json({
      success: false,
      message: 'Error creating event',
      error: error.message,
    });
  }
};

/**
 * Get All Events
 * GET /events
 * Public endpoint - anyone can view events
 */
const getAllEvents = (req, res) => {
  try {
    const { status, category, page = 1, limit = 10 } = req.query;

    // Filter events
    let filteredEvents = [...store.events];

    if (status) {
      filteredEvents = filteredEvents.filter((e) => e.status === status);
    }

    if (category) {
      filteredEvents = filteredEvents.filter(
        (e) => e.category.toLowerCase() === category.toLowerCase()
      );
    }

    // Pagination
    const startIndex = (parseInt(page) - 1) * parseInt(limit);
    const endIndex = startIndex + parseInt(limit);
    const paginatedEvents = filteredEvents.slice(startIndex, endIndex);

    // Enhance event data with participant count and organizer info
    const enrichedEvents = paginatedEvents.map((event) => {
      const organizer = store.users.find((u) => u.id === event.organizerId);
      return {
        ...event,
        participantCount: event.participants.length,
        availableSeats: event.capacity - event.participants.length,
        organizer: organizer
          ? {
              id: organizer.id,
              fullName: organizer.fullName,
              email: organizer.email,
            }
          : null,
      };
    });

    return res.status(200).json({
      success: true,
      data: enrichedEvents,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: filteredEvents.length,
        pages: Math.ceil(filteredEvents.length / parseInt(limit)),
      },
    });
  } catch (error) {
    console.error('Error fetching events:', error);
    return res.status(500).json({
      success: false,
      message: 'Error fetching events',
      error: error.message,
    });
  }
};

/**
 * Get Single Event
 * GET /events/:id
 */
const getEventById = (req, res) => {
  try {
    const { id } = req.params;

    const event = store.events.find((e) => e.id === id);

    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Event not found',
      });
    }

    // Enhance event data
    const organizer = store.users.find((u) => u.id === event.organizerId);
    const participants = event.participants.map((participantId) => {
      const user = store.users.find((u) => u.id === participantId);
      return user
        ? {
            id: user.id,
            fullName: user.fullName,
            email: user.email,
          }
        : null;
    });

    const enrichedEvent = {
      ...event,
      organizer: organizer
        ? {
            id: organizer.id,
            fullName: organizer.fullName,
            email: organizer.email,
          }
        : null,
      participants: participants.filter((p) => p !== null),
      participantCount: event.participants.length,
      availableSeats: event.capacity - event.participants.length,
    };

    return res.status(200).json({
      success: true,
      data: enrichedEvent,
    });
  } catch (error) {
    console.error('Error fetching event:', error);
    return res.status(500).json({
      success: false,
      message: 'Error fetching event',
      error: error.message,
    });
  }
};

/**
 * Update Event
 * PUT /events/:id
 * Only organizer of the event can update it
 */
const updateEvent = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, date, time, location, capacity, status } =
      req.body;

    const event = store.events.find((e) => e.id === id);

    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Event not found',
      });
    }

    // Check authorization
    if (event.organizerId !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to update this event',
      });
    }

    // Validate date format if provided
    if (date) {
      const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
      if (!dateRegex.test(date)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid date format. Use YYYY-MM-DD',
        });
      }
      event.date = date;
    }

    // Validate time format if provided
    if (time) {
      const timeRegex = /^\d{2}:\d{2}$/;
      if (!timeRegex.test(time)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid time format. Use HH:MM',
        });
      }
      event.time = time;
    }

    // Update event fields
    if (title) event.title = title;
    if (description) event.description = description;
    if (location) event.location = location;
    if (capacity) event.capacity = parseInt(capacity);
    if (status) event.status = status;
    event.updatedAt = new Date();

    // Send update notifications to registered participants
    const organizer = store.users.find((u) => u.id === event.organizerId);
    if (organizer) {
      event.participants.forEach((participantId) => {
        const participant = store.users.find((u) => u.id === participantId);
        if (participant) {
          sendEventUpdateEmail(participant.email, event).catch((err) => {
            console.error('Failed to send update email:', err);
          });
        }
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Event updated successfully',
      data: event,
    });
  } catch (error) {
    console.error('Error updating event:', error);
    return res.status(500).json({
      success: false,
      message: 'Error updating event',
      error: error.message,
    });
  }
};

/**
 * Delete Event
 * DELETE /events/:id
 * Only organizer of the event can delete it
 */
const deleteEvent = (req, res) => {
  try {
    const { id } = req.params;

    const eventIndex = store.events.findIndex((e) => e.id === id);

    if (eventIndex === -1) {
      return res.status(404).json({
        success: false,
        message: 'Event not found',
      });
    }

    const event = store.events[eventIndex];

    // Check authorization
    if (event.organizerId !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to delete this event',
      });
    }

    // Remove event
    store.events.splice(eventIndex, 1);

    // Remove associated registrations
    store.registrations = store.registrations.filter(
      (r) => r.eventId !== id
    );

    return res.status(200).json({
      success: true,
      message: 'Event deleted successfully',
    });
  } catch (error) {
    console.error('Error deleting event:', error);
    return res.status(500).json({
      success: false,
      message: 'Error deleting event',
      error: error.message,
    });
  }
};

/**
 * Get Events Created by Current User
 * GET /events/organizer/my-events
 */
const getMyEvents = (req, res) => {
  try {
    const myEvents = store.events.filter(
      (e) => e.organizerId === req.user.id
    );

    const enrichedEvents = myEvents.map((event) => ({
      ...event,
      participantCount: event.participants.length,
      availableSeats: event.capacity - event.participants.length,
    }));

    return res.status(200).json({
      success: true,
      data: enrichedEvents,
      total: enrichedEvents.length,
    });
  } catch (error) {
    console.error('Error fetching user events:', error);
    return res.status(500).json({
      success: false,
      message: 'Error fetching your events',
      error: error.message,
    });
  }
};

module.exports = {
  createEvent,
  getAllEvents,
  getEventById,
  updateEvent,
  deleteEvent,
  getMyEvents,
};
