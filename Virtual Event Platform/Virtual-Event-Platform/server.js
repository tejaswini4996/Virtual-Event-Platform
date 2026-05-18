/**
 * Virtual Event Management Platform
 * Main Server File
 */

require('dotenv').config();
const express = require('express');
const authRoutes = require('./routes/authRoutes');
const eventRoutes = require('./routes/eventRoutes');
const registrationRoutes = require('./routes/registrationRoutes');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// CORS Middleware (optional - for frontend integration)
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') {
    return res.sendStatus(200);
  }
  next();
});

// Request logging middleware
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  next();
});

// Health check endpoint
app.get('/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Server is running',
    timestamp: new Date(),
  });
});

// Routes
app.use('/auth', authRoutes);
app.use('/events', eventRoutes);
app.use('/', registrationRoutes);

// API Documentation endpoint
app.get('/api/docs', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Virtual Event Management Platform API',
    version: '1.0.0',
    endpoints: {
      authentication: {
        'POST /auth/register': 'Register new user',
        'POST /auth/login': 'Login user',
        'GET /auth/profile': 'Get current user profile (auth required)',
        'PUT /auth/profile': 'Update user profile (auth required)',
      },
      events: {
        'GET /events': 'Get all events',
        'POST /events': 'Create new event (organizer only)',
        'GET /events/:id': 'Get specific event',
        'PUT /events/:id': 'Update event (organizer only)',
        'DELETE /events/:id': 'Delete event (organizer only)',
        'GET /events/organizer/my-events':
          'Get user\'s created events (organizer only)',
      },
      registrations: {
        'POST /events/:eventId/register': 'Register for event',
        'DELETE /events/:eventId/register': 'Unregister from event',
        'GET /my-registrations': 'Get user\'s registrations',
        'GET /events/:eventId/participants':
          'Get event participants (organizer only)',
        'GET /events/:eventId/check-registration':
          'Check user registration status',
      },
    },
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Endpoint not found',
    path: req.path,
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Error:', err);
  res.status(500).json({
    success: false,
    message: 'Internal server error',
    error: process.env.NODE_ENV === 'development' ? err.message : undefined,
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`\n${'='.repeat(50)}`);
  console.log(`Virtual Event Management Platform`);
  console.log(`Server running on port ${PORT}`);
  console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`API Documentation: http://localhost:${PORT}/api/docs`);
  console.log(`Health Check: http://localhost:${PORT}/health`);
  console.log(`${'='.repeat(50)}\n`);
});

module.exports = app;
