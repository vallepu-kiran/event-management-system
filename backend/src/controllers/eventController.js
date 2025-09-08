const { validationResult } = require('express-validator');
const eventService = require('../services/eventService');

const eventController = {
  // Create a new event
  createEvent: async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          error: 'Validation failed',
          details: errors.array()
        });
      }

      const eventData = req.body;
      const event = await eventService.createEvent(eventData);
      
      res.status(201).json({
        success: true,
        message: 'Event created successfully',
        data: event
      });
    } catch (error) {
      console.error('Create event error:', error);
      res.status(500).json({
        error: 'Failed to create event',
        message: error.message
      });
    }
  },

  // Get all upcoming events
  getUpcomingEvents: async (req, res) => {
    try {
      const { page = 1, limit = 10, timezone } = req.query;
      const events = await eventService.getUpcomingEvents(parseInt(page), parseInt(limit), timezone);
      
      res.json({
        success: true,
        data: events.events,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total: events.total,
          totalPages: Math.ceil(events.total / parseInt(limit))
        }
      });
    } catch (error) {
      console.error('Get upcoming events error:', error);
      res.status(500).json({
        error: 'Failed to retrieve events',
        message: error.message
      });
    }
  },

  // Register attendee for an event
  registerAttendee: async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          error: 'Validation failed',
          details: errors.array()
        });
      }

      const eventId = parseInt(req.params.event_id);
      const { name, email } = req.body;
      
      const registration = await eventService.registerAttendee(eventId, { name, email });
      
      res.status(201).json({
        success: true,
        message: 'Successfully registered for event',
        data: registration
      });
    } catch (error) {
      console.error('Register attendee error:', error);
      
      if (error.message.includes('not found')) {
        return res.status(404).json({
          error: 'Event not found',
          message: error.message
        });
      }
      
      if (error.message.includes('already registered') || error.message.includes('duplicate')) {
        return res.status(409).json({
          error: 'Registration conflict',
          message: error.message
        });
      }
      
      if (error.message.includes('capacity') || error.message.includes('full')) {
        return res.status(400).json({
          error: 'Event full',
          message: error.message
        });
      }
      
      res.status(500).json({
        error: 'Failed to register attendee',
        message: error.message
      });
    }
  },

  // Get attendees for an event
  getEventAttendees: async (req, res) => {
    try {
      const eventId = parseInt(req.params.event_id);
      const { page = 1, limit = 10 } = req.query;
      
      const result = await eventService.getEventAttendees(eventId, parseInt(page), parseInt(limit));
      
      res.json({
        success: true,
        data: result.attendees,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total: result.total,
          totalPages: Math.ceil(result.total / parseInt(limit))
        }
      });
    } catch (error) {
      console.error('Get event attendees error:', error);
      
      if (error.message.includes('not found')) {
        return res.status(404).json({
          error: 'Event not found',
          message: error.message
        });
      }
      
      res.status(500).json({
        error: 'Failed to retrieve attendees',
        message: error.message
      });
    }
  }
};

module.exports = eventController;