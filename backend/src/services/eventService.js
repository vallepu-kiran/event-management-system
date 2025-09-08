const { Event, Attendee } = require('../models');
const { Op } = require('sequelize');
const moment = require('moment-timezone');

const eventService = {
  // Create a new event
  createEvent: async (eventData) => {
    try {
      const event = await Event.create({
        name: eventData.name,
        location: eventData.location,
        start_time: eventData.start_time,
        end_time: eventData.end_time,
        max_capacity: eventData.max_capacity,
        timezone: eventData.timezone || process.env.DEFAULT_TIMEZONE || 'Asia/Kolkata'
      });
      
      return event;
    } catch (error) {
      throw new Error(`Failed to create event: ${error.message}`);
    }
  },

  // Get upcoming events
  getUpcomingEvents: async (page = 1, limit = 10, timezone) => {
    try {
      const offset = (page - 1) * limit;
      const now = new Date();
      
      const { rows: events, count: total } = await Event.findAndCountAll({
        where: {
          start_time: {
            [Op.gt]: now
          }
        },
        order: [['start_time', 'ASC']],
        limit,
        offset,
        include: [{
          model: Attendee,
          as: 'attendees',
          attributes: ['id'],
          required: false
        }]
      });

      // Add attendee count and convert timezone if requested
      const eventsWithCount = events.map(event => {
        const eventData = event.toJSON();
        eventData.registered_count = event.attendees ? event.attendees.length : 0;
        eventData.available_spots = event.max_capacity - eventData.registered_count;
        
        // Convert to requested timezone if provided
        if (timezone && timezone !== event.timezone) {
          eventData.start_time = event.getLocalStartTime(timezone).format();
          eventData.end_time = event.getLocalEndTime(timezone).format();
          eventData.display_timezone = timezone;
        }
        
        delete eventData.attendees;
        return eventData;
      });

      return {
        events: eventsWithCount,
        total
      };
    } catch (error) {
      throw new Error(`Failed to retrieve events: ${error.message}`);
    }
  },

  // Register attendee for an event
  registerAttendee: async (eventId, attendeeData) => {
    try {
      // Check if event exists
      const event = await Event.findByPk(eventId);
      if (!event) {
        throw new Error('Event not found');
      }

      // Check if event has already started
      if (new Date() > event.start_time) {
        throw new Error('Cannot register for an event that has already started');
      }

      // Check if attendee is already registered
      const isAlreadyRegistered = await Attendee.isEmailRegistered(eventId, attendeeData.email);
      if (isAlreadyRegistered) {
        throw new Error('Email is already registered for this event');
      }

      // Check capacity
      const currentAttendeeCount = await Attendee.getEventAttendeeCount(eventId);
      if (currentAttendeeCount >= event.max_capacity) {
        throw new Error('Event has reached maximum capacity');
      }

      // Create attendee registration
      const attendee = await Attendee.create({
        event_id: eventId,
        name: attendeeData.name,
        email: attendeeData.email
      });

      // Return attendee with event info
      const attendeeWithEvent = await Attendee.findByPk(attendee.id, {
        include: [{
          model: Event,
          as: 'event',
          attributes: ['id', 'name', 'location', 'start_time', 'end_time']
        }]
      });

      return attendeeWithEvent;
    } catch (error) {
      throw new Error(`Failed to register attendee: ${error.message}`);
    }
  },

  // Get attendees for an event
  getEventAttendees: async (eventId, page = 1, limit = 10) => {
    try {
      // Check if event exists
      const event = await Event.findByPk(eventId);
      if (!event) {
        throw new Error('Event not found');
      }

      const offset = (page - 1) * limit;

      const { rows: attendees, count: total } = await Attendee.findAndCountAll({
        where: {
          event_id: eventId
        },
        attributes: ['id', 'name', 'email', 'registration_time'],
        order: [['registration_time', 'ASC']],
        limit,
        offset
      });

      return {
        attendees,
        total,
        event: {
          id: event.id,
          name: event.name,
          max_capacity: event.max_capacity,
          available_spots: event.max_capacity - total
        }
      };
    } catch (error) {
      throw new Error(`Failed to retrieve attendees: ${error.message}`);
    }
  }
};

module.exports = eventService;