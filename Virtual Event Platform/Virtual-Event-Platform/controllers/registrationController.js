/**
 * Registration Controller
 * Handles user registration for events
 */

const { v4: uuidv4 } = require('uuid');
const store = require('../config/database');
const { sendEventRegistrationEmail } = require('../config/emailService');

/**
 * Register User for Event
 * POST /events/:eventId/register
 */
const registerForEvent = async (req, res) => {
  try {
    const { eventId } = req.params;
    const userId = req.user.id;

    // Find event
    const event = store.events.find((e) => e.id === eventId);
    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Event not found',
      });
    }

    // Check if event has available seats
    if (event.participants.length >= event.capacity) {
      return res.status(400).json({
        success: false,
        message: 'Event is full. No more registrations are available.',
      });
    }

    // Check if user already registered
    if (event.participants.includes(userId)) {
      return res.status(409).json({
        success: false,
        message: 'You are already registered for this event',
      });
    }

    // Find user
    const user = store.users.find((u) => u.id === userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    // Add user to event participants
    event.participants.push(userId);

    // Create registration record
    const registration = {
      id: uuidv4(),
      userId,
      eventId,
      registeredAt: new Date(),
      status: 'confirmed',
      ticketNumber: `TICKET-${Date.now()}`,
    };

    store.registrations.push(registration);

    // Send registration confirmation email
    sendEventRegistrationEmail(user.email, user.fullName, event).catch(
      (err) => {
        console.error('Failed to send registration email:', err);
      }
    );

    return res.status(201).json({
      success: true,
      message: 'Successfully registered for the event',
      data: {
        registration,
        event: {
          id: event.id,
          title: event.title,
          date: event.date,
          time: event.time,
          location: event.location,
        },
      },
    });
  } catch (error) {
    console.error('Error registering for event:', error);
    return res.status(500).json({
      success: false,
      message: 'Error registering for event',
      error: error.message,
    });
  }
};

/**
 * Unregister User from Event
 * DELETE /events/:eventId/register
 */
const unregisterFromEvent = (req, res) => {
  try {
    const { eventId } = req.params;
    const userId = req.user.id;

    // Find event
    const event = store.events.find((e) => e.id === eventId);
    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Event not found',
      });
    }

    // Check if user is registered
    const participantIndex = event.participants.indexOf(userId);
    if (participantIndex === -1) {
      return res.status(404).json({
        success: false,
        message: 'You are not registered for this event',
      });
    }

    // Remove user from participants
    event.participants.splice(participantIndex, 1);

    // Remove registration record
    store.registrations = store.registrations.filter(
      (r) => !(r.eventId === eventId && r.userId === userId)
    );

    return res.status(200).json({
      success: true,
      message: 'Successfully unregistered from the event',
    });
  } catch (error) {
    console.error('Error unregistering from event:', error);
    return res.status(500).json({
      success: false,
      message: 'Error unregistering from event',
      error: error.message,
    });
  }
};

/**
 * Get User's Event Registrations
 * GET /my-registrations
 */
const getUserRegistrations = (req, res) => {
  try {
    const userId = req.user.id;

    // Find all registrations for user
    const userRegistrations = store.registrations.filter(
      (r) => r.userId === userId
    );

    // Enhance with event details
    const enrichedRegistrations = userRegistrations.map((registration) => {
      const event = store.events.find((e) => e.id === registration.eventId);
      return {
        ...registration,
        event: event
          ? {
              id: event.id,
              title: event.title,
              date: event.date,
              time: event.time,
              location: event.location,
              description: event.description,
            }
          : null,
      };
    });

    return res.status(200).json({
      success: true,
      data: enrichedRegistrations,
      total: enrichedRegistrations.length,
    });
  } catch (error) {
    console.error('Error fetching user registrations:', error);
    return res.status(500).json({
      success: false,
      message: 'Error fetching your registrations',
      error: error.message,
    });
  }
};

/**
 * Get Event Participants (Organizer Only)
 * GET /events/:eventId/participants
 */
const getEventParticipants = (req, res) => {
  try {
    const { eventId } = req.params;

    // Find event
    const event = store.events.find((e) => e.id === eventId);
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
        message: 'You are not authorized to view this event participants',
      });
    }

    // Get participant details
    const participants = event.participants.map((participantId) => {
      const user = store.users.find((u) => u.id === participantId);
      const registration = store.registrations.find(
        (r) => r.userId === participantId && r.eventId === eventId
      );
      return {
        user: user
          ? {
              id: user.id,
              fullName: user.fullName,
              email: user.email,
              profilePicture: user.profilePicture,
            }
          : null,
        registration: registration || null,
      };
    });

    return res.status(200).json({
      success: true,
      eventTitle: event.title,
      data: participants,
      total: participants.length,
    });
  } catch (error) {
    console.error('Error fetching event participants:', error);
    return res.status(500).json({
      success: false,
      message: 'Error fetching event participants',
      error: error.message,
    });
  }
};

/**
 * Check if User is Registered for Event
 * GET /events/:eventId/check-registration
 */
const checkEventRegistration = (req, res) => {
  try {
    const { eventId } = req.params;
    const userId = req.user.id;

    const event = store.events.find((e) => e.id === eventId);
    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Event not found',
      });
    }

    const isRegistered = event.participants.includes(userId);
    const registration = store.registrations.find(
      (r) => r.userId === userId && r.eventId === eventId
    );

    return res.status(200).json({
      success: true,
      data: {
        isRegistered,
        registration: isRegistered ? registration : null,
      },
    });
  } catch (error) {
    console.error('Error checking registration:', error);
    return res.status(500).json({
      success: false,
      message: 'Error checking registration status',
      error: error.message,
    });
  }
};

module.exports = {
  registerForEvent,
  unregisterFromEvent,
  getUserRegistrations,
  getEventParticipants,
  checkEventRegistration,
};
