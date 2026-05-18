# Virtual Event Management Platform

A comprehensive backend system for managing virtual events with user authentication, event scheduling, and participant management.

## 🎯 Features

### Authentication & User Management
- **User Registration**: Secure user registration with email validation
- **User Login**: JWT-based authentication with bcrypt password hashing
- **User Profiles**: View and update user profile information
- **Role-Based Access**: Support for organizers and attendees
- **Welcome Emails**: Automated welcome emails on registration

### Event Management
- **Create Events**: Organizers can create events with date, time, location, and capacity
- **Update Events**: Organizers can modify event details
- **Delete Events**: Organizers can delete events
- **View Events**: Public event listing with filtering and pagination
- **Event Details**: Comprehensive event information with organizer details
- **My Events**: Organizers can view their created events

### Participant Management
- **Event Registration**: Users can register for events
- **Capacity Management**: Prevent registrations when event is full
- **Registration Confirmation**: Email confirmations sent on successful registration
- **Participant List**: Organizers can view registered participants
- **Unregister**: Users can unregister from events
- **Registration Status**: Check if user is registered for an event

### Technical Features
- **In-Memory Storage**: Uses in-memory data structures (arrays, objects) for data storage
- **REST API**: Complete RESTful API endpoints
- **JWT Authentication**: Secure token-based authentication
- **Email Notifications**: Automated email sending for important events
- **Error Handling**: Comprehensive error handling and validation
- **Async/Await**: Asynchronous operations for non-blocking execution
- **CORS Support**: Cross-origin resource sharing enabled

## 📦 Project Setup

### Prerequisites
- Node.js (v14+)
- npm or yarn
- Email account (Gmail recommended for SMTP)

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd express-mvc-app