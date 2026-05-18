/**
 * Email Service Configuration
 * Handles sending emails for user registration and event notifications
 */

const nodemailer = require('nodemailer');

// Create a transporter for sending emails
const createTransporter = () => {
  return nodemailer.createTransport({
    host: process.env.EMAIL_HOST,
    port: process.env.EMAIL_PORT,
    secure: false, // true for 465, false for other ports
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASSWORD,
    },
  });
};

/**
 * Send Welcome Email
 * @param {string} email - User email address
 * @param {string} userName - User's full name
 * @returns {Promise}
 */
const sendWelcomeEmail = async (email, userName) => {
  const transporter = createTransporter();

  const mailOptions = {
    from: process.env.EMAIL_FROM,
    to: email,
    subject: `Welcome to ${process.env.APP_NAME}!`,
    html: `
      <h2>Welcome to ${process.env.APP_NAME}!</h2>
      <p>Hi ${userName},</p>
      <p>Thank you for registering with us. Your account has been successfully created.</p>
      <p>You can now:</p>
      <ul>
        <li>Log in to your account</li>
        <li>Browse and register for events</li>
        <li>Create and manage your own events (if you're an organizer)</li>
      </ul>
      <p>Best regards,<br/>${process.env.APP_NAME} Team</p>
    `,
  };

  try {
    await transporter.sendMail(mailOptions);
    console.log(`Welcome email sent to ${email}`);
    return { success: true, message: 'Welcome email sent successfully' };
  } catch (error) {
    console.error('Error sending welcome email:', error.message);
    // Don't throw error - email sending failure shouldn't block registration
    return { success: false, message: error.message };
  }
};

/**
 * Send Event Registration Confirmation
 * @param {string} email - User email address
 * @param {string} userName - User's full name
 * @param {object} event - Event details
 * @returns {Promise}
 */
const sendEventRegistrationEmail = async (email, userName, event) => {
  const transporter = createTransporter();

  const mailOptions = {
    from: process.env.EMAIL_FROM,
    to: email,
    subject: `Event Registration Confirmation: ${event.title}`,
    html: `
      <h2>Registration Confirmed!</h2>
      <p>Hi ${userName},</p>
      <p>You have successfully registered for the following event:</p>
      <h3>${event.title}</h3>
      <p><strong>Date:</strong> ${event.date}</p>
      <p><strong>Time:</strong> ${event.time}</p>
      <p><strong>Description:</strong> ${event.description}</p>
      <p><strong>Location:</strong> ${event.location}</p>
      <p>We look forward to seeing you at the event!</p>
      <p>Best regards,<br/>${process.env.APP_NAME} Team</p>
    `,
  };

  try {
    await transporter.sendMail(mailOptions);
    console.log(`Event registration email sent to ${email}`);
    return { success: true, message: 'Registration confirmation email sent' };
  } catch (error) {
    console.error('Error sending event registration email:', error.message);
    return { success: false, message: error.message };
  }
};

/**
 * Send Event Update Notification
 * @param {string} email - User email address
 * @param {object} event - Updated event details
 * @returns {Promise}
 */
const sendEventUpdateEmail = async (email, event) => {
  const transporter = createTransporter();

  const mailOptions = {
    from: process.env.EMAIL_FROM,
    to: email,
    subject: `Event Update: ${event.title}`,
    html: `
      <h2>Event Details Updated</h2>
      <p>An event you're registered for has been updated:</p>
      <h3>${event.title}</h3>
      <p><strong>Date:</strong> ${event.date}</p>
      <p><strong>Time:</strong> ${event.time}</p>
      <p><strong>Description:</strong> ${event.description}</p>
      <p><strong>Location:</strong> ${event.location}</p>
      <p>Please review the updated details.</p>
      <p>Best regards,<br/>${process.env.APP_NAME} Team</p>
    `,
  };

  try {
    await transporter.sendMail(mailOptions);
    console.log(`Event update email sent to ${email}`);
    return { success: true, message: 'Update notification sent' };
  } catch (error) {
    console.error('Error sending event update email:', error.message);
    return { success: false, message: error.message };
  }
};

module.exports = {
  sendWelcomeEmail,
  sendEventRegistrationEmail,
  sendEventUpdateEmail,
  createTransporter,
};
