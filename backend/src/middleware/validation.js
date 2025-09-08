const { body, param, query } = require('express-validator');
const moment = require('moment-timezone');

const validationRules = {
  createEvent: [
    body('name')
      .trim()
      .notEmpty()
      .withMessage('Event name is required')
      .isLength({ min: 1, max: 255 })
      .withMessage('Event name must be between 1 and 255 characters'),
    
    body('location')
      .trim()
      .notEmpty()
      .withMessage('Location is required')
      .isLength({ min: 1, max: 500 })
      .withMessage('Location must be between 1 and 500 characters'),
    
    body('start_time')
      .notEmpty()
      .withMessage('Start time is required')
      .isISO8601()
      .withMessage('Start time must be a valid ISO 8601 date')
      .custom((value) => {
        const startTime = moment(value);
        const now = moment();
        if (startTime.isBefore(now)) {
          throw new Error('Start time must be in the future');
        }
        return true;
      }),
    
    body('end_time')
      .notEmpty()
      .withMessage('End time is required')
      .isISO8601()
      .withMessage('End time must be a valid ISO 8601 date')
      .custom((value, { req }) => {
        const endTime = moment(value);
        const startTime = moment(req.body.start_time);
        if (endTime.isSameOrBefore(startTime)) {
          throw new Error('End time must be after start time');
        }
        return true;
      }),
    
    body('max_capacity')
      .isInt({ min: 1 })
      .withMessage('Max capacity must be a positive integer'),
    
    body('timezone')
      .optional()
      .custom((value) => {
        if (value && !moment.tz.names().includes(value)) {
          throw new Error('Invalid timezone');
        }
        return true;
      })
  ],

  registerAttendee: [
    param('event_id')
      .isInt({ min: 1 })
      .withMessage('Event ID must be a positive integer'),
    
    body('name')
      .trim()
      .notEmpty()
      .withMessage('Name is required')
      .isLength({ min: 1, max: 255 })
      .withMessage('Name must be between 1 and 255 characters'),
    
    body('email')
      .trim()
      .notEmpty()
      .withMessage('Email is required')
      .isEmail()
      .withMessage('Must be a valid email address')
      .normalizeEmail()
      .isLength({ min: 5, max: 255 })
      .withMessage('Email must be between 5 and 255 characters')
  ],

  getEventAttendees: [
    param('event_id')
      .isInt({ min: 1 })
      .withMessage('Event ID must be a positive integer'),
    
    query('page')
      .optional()
      .isInt({ min: 1 })
      .withMessage('Page must be a positive integer'),
    
    query('limit')
      .optional()
      .isInt({ min: 1, max: 100 })
      .withMessage('Limit must be between 1 and 100')
  ],

  getUpcomingEvents: [
    query('page')
      .optional()
      .isInt({ min: 1 })
      .withMessage('Page must be a positive integer'),
    
    query('limit')
      .optional()
      .isInt({ min: 1, max: 100 })
      .withMessage('Limit must be between 1 and 100'),
    
    query('timezone')
      .optional()
      .custom((value) => {
        if (value && !moment.tz.names().includes(value)) {
          throw new Error('Invalid timezone');
        }
        return true;
      })
  ]
};

module.exports = validationRules;