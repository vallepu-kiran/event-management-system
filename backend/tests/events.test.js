const request = require('supertest');
const app = require('../src/app');
const { Event, Attendee } = require('../src/models');
const db = require('../src/config/database');

describe('Event Management API', () => {
  beforeAll(async () => {
    await db.sync({ force: true });
  });

  afterAll(async () => {
    await db.close();
  });

  beforeEach(async () => {
    await Event.destroy({ where: {} });
    await Attendee.destroy({ where: {} });
  });

  describe('POST /api/events', () => {
    it('should create a new event successfully', async () => {
      const eventData = {
        name: 'Test Event',
        location: 'Test Location',
        start_time: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(), // Tomorrow
        end_time: new Date(Date.now() + 24 * 60 * 60 * 1000 + 2 * 60 * 60 * 1000).toISOString(), // Tomorrow + 2 hours
        max_capacity: 100,
        timezone: 'Asia/Kolkata'
      };

      const response = await request(app)
        .post('/api/events')
        .send(eventData)
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.data.name).toBe(eventData.name);
      expect(response.body.data.location).toBe(eventData.location);
      expect(response.body.data.max_capacity).toBe(eventData.max_capacity);
    });

    it('should reject event with invalid data', async () => {
      const invalidEventData = {
        name: '',
        location: 'Test Location',
        start_time: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(), // Yesterday (past date)
        end_time: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
        max_capacity: -1
      };

      const response = await request(app)
        .post('/api/events')
        .send(invalidEventData)
        .expect(400);

      expect(response.body.error).toBe('Validation failed');
      expect(response.body.details).toBeDefined();
    });

    it('should reject event where end time is before start time', async () => {
      const eventData = {
        name: 'Test Event',
        location: 'Test Location',
        start_time: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
        end_time: new Date(Date.now() + 12 * 60 * 60 * 1000).toISOString(), // Earlier than start
        max_capacity: 100
      };

      const response = await request(app)
        .post('/api/events')
        .send(eventData)
        .expect(400);

      expect(response.body.error).toBe('Validation failed');
    });
  });

  describe('GET /api/events', () => {
    beforeEach(async () => {
      // Create test events
      await Event.create({
        name: 'Future Event 1',
        location: 'Location 1',
        start_time: new Date(Date.now() + 24 * 60 * 60 * 1000),
        end_time: new Date(Date.now() + 24 * 60 * 60 * 1000 + 2 * 60 * 60 * 1000),
        max_capacity: 50,
        timezone: 'Asia/Kolkata'
      });

      await Event.create({
        name: 'Future Event 2',
        location: 'Location 2',
        start_time: new Date(Date.now() + 48 * 60 * 60 * 1000),
        end_time: new Date(Date.now() + 48 * 60 * 60 * 1000 + 2 * 60 * 60 * 1000),
        max_capacity: 100,
        timezone: 'Asia/Kolkata'
      });

      // Past event (should not be returned)
      await Event.create({
        name: 'Past Event',
        location: 'Past Location',
        start_time: new Date(Date.now() - 48 * 60 * 60 * 1000),
        end_time: new Date(Date.now() - 46 * 60 * 60 * 1000),
        max_capacity: 30,
        timezone: 'Asia/Kolkata'
      });
    });

    it('should get upcoming events only', async () => {
      const response = await request(app)
        .get('/api/events')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveLength(2);
      expect(response.body.data[0].name).toBe('Future Event 1');
      expect(response.body.data[1].name).toBe('Future Event 2');
      expect(response.body.pagination).toBeDefined();
    });

    it('should respect pagination parameters', async () => {
      const response = await request(app)
        .get('/api/events?page=1&limit=1')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveLength(1);
      expect(response.body.pagination.page).toBe(1);
      expect(response.body.pagination.limit).toBe(1);
      expect(response.body.pagination.total).toBe(2);
    });
  });

  describe('POST /api/events/:event_id/register', () => {
    let testEvent;

    beforeEach(async () => {
      testEvent = await Event.create({
        name: 'Test Registration Event',
        location: 'Test Location',
        start_time: new Date(Date.now() + 24 * 60 * 60 * 1000),
        end_time: new Date(Date.now() + 24 * 60 * 60 * 1000 + 2 * 60 * 60 * 1000),
        max_capacity: 2,
        timezone: 'Asia/Kolkata'
      });
    });

    it('should register attendee successfully', async () => {
      const attendeeData = {
        name: 'John Doe',
        email: 'john.doe@example.com'
      };

      const response = await request(app)
        .post(`/api/events/${testEvent.id}/register`)
        .send(attendeeData)
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.data.name).toBe(attendeeData.name);
      expect(response.body.data.email).toBe(attendeeData.email.toLowerCase());
    });

    it('should prevent duplicate registration', async () => {
      const attendeeData = {
        name: 'John Doe',
        email: 'john.doe@example.com'
      };

      // First registration
      await request(app)
        .post(`/api/events/${testEvent.id}/register`)
        .send(attendeeData)
        .expect(201);

      // Duplicate registration
      const response = await request(app)
        .post(`/api/events/${testEvent.id}/register`)
        .send(attendeeData)
        .expect(409);

      expect(response.body.error).toBe('Registration conflict');
    });

    it('should prevent registration when event is full', async () => {
      // Fill the event to capacity
      await Attendee.create({
        event_id: testEvent.id,
        name: 'Attendee 1',
        email: 'attendee1@example.com'
      });

      await Attendee.create({
        event_id: testEvent.id,
        name: 'Attendee 2',
        email: 'attendee2@example.com'
      });

      // Try to register one more
      const attendeeData = {
        name: 'John Doe',
        email: 'john.doe@example.com'
      };

      const response = await request(app)
        .post(`/api/events/${testEvent.id}/register`)
        .send(attendeeData)
        .expect(400);

      expect(response.body.error).toBe('Event full');
    });

    it('should reject registration for non-existent event', async () => {
      const attendeeData = {
        name: 'John Doe',
        email: 'john.doe@example.com'
      };

      const response = await request(app)
        .post('/api/events/99999/register')
        .send(attendeeData)
        .expect(404);

      expect(response.body.error).toBe('Event not found');
    });

    it('should validate attendee data', async () => {
      const invalidData = {
        name: '',
        email: 'invalid-email'
      };

      const response = await request(app)
        .post(`/api/events/${testEvent.id}/register`)
        .send(invalidData)
        .expect(400);

      expect(response.body.error).toBe('Validation failed');
    });
  });

  describe('GET /api/events/:event_id/attendees', () => {
    let testEvent;

    beforeEach(async () => {
      testEvent = await Event.create({
        name: 'Test Attendees Event',
        location: 'Test Location',
        start_time: new Date(Date.now() + 24 * 60 * 60 * 1000),
        end_time: new Date(Date.now() + 24 * 60 * 60 * 1000 + 2 * 60 * 60 * 1000),
        max_capacity: 100,
        timezone: 'Asia/Kolkata'
      });

      // Create test attendees
      await Attendee.create({
        event_id: testEvent.id,
        name: 'John Doe',
        email: 'john.doe@example.com'
      });

      await Attendee.create({
        event_id: testEvent.id,
        name: 'Jane Smith',
        email: 'jane.smith@example.com'
      });
    });

    it('should get attendees for an event', async () => {
      const response = await request(app)
        .get(`/api/events/${testEvent.id}/attendees`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveLength(2);
      expect(response.body.data[0].name).toBe('John Doe');
      expect(response.body.data[1].name).toBe('Jane Smith');
      expect(response.body.pagination).toBeDefined();
    });

    it('should respect pagination for attendees', async () => {
      const response = await request(app)
        .get(`/api/events/${testEvent.id}/attendees?page=1&limit=1`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveLength(1);
      expect(response.body.pagination.page).toBe(1);
      expect(response.body.pagination.limit).toBe(1);
      expect(response.body.pagination.total).toBe(2);
    });

    it('should return 404 for non-existent event', async () => {
      const response = await request(app)
        .get('/api/events/99999/attendees')
        .expect(404);

      expect(response.body.error).toBe('Event not found');
    });
  });

  describe('GET /api/health', () => {
    it('should return health status', async () => {
      const response = await request(app)
        .get('/api/health')
        .expect(200);

      expect(response.body.status).toBe('OK');
      expect(response.body.message).toBeDefined();
    });
  });
});