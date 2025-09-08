const express = require('express');
const router = express.Router();
const eventController = require('../controllers/eventController');
const validationRules = require('../middleware/validation');

/**
 * @swagger
 * components:
 *   schemas:
 *     Event:
 *       type: object
 *       required:
 *         - name
 *         - location
 *         - start_time
 *         - end_time
 *         - max_capacity
 *       properties:
 *         id:
 *           type: integer
 *           description: Event ID
 *         name:
 *           type: string
 *           description: Event name
 *         location:
 *           type: string
 *           description: Event location
 *         start_time:
 *           type: string
 *           format: date-time
 *           description: Event start time in ISO 8601 format
 *         end_time:
 *           type: string
 *           format: date-time
 *           description: Event end time in ISO 8601 format
 *         max_capacity:
 *           type: integer
 *           minimum: 1
 *           description: Maximum number of attendees
 *         timezone:
 *           type: string
 *           description: Event timezone
 *         registered_count:
 *           type: integer
 *           description: Number of registered attendees
 *         available_spots:
 *           type: integer
 *           description: Available spots remaining
 *     
 *     Attendee:
 *       type: object
 *       required:
 *         - name
 *         - email
 *       properties:
 *         id:
 *           type: integer
 *           description: Attendee ID
 *         name:
 *           type: string
 *           description: Attendee name
 *         email:
 *           type: string
 *           format: email
 *           description: Attendee email address
 *         registration_time:
 *           type: string
 *           format: date-time
 *           description: Registration timestamp
 *     
 *     Error:
 *       type: object
 *       properties:
 *         error:
 *           type: string
 *           description: Error type
 *         message:
 *           type: string
 *           description: Error message
 *         details:
 *           type: array
 *           description: Detailed validation errors
 */

/**
 * @swagger
 * /api/events:
 *   post:
 *     summary: Create a new event
 *     tags: [Events]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - location
 *               - start_time
 *               - end_time
 *               - max_capacity
 *             properties:
 *               name:
 *                 type: string
 *                 example: "Tech Conference 2024"
 *               location:
 *                 type: string
 *                 example: "Mumbai Convention Center"
 *               start_time:
 *                 type: string
 *                 format: date-time
 *                 example: "2024-12-15T10:00:00+05:30"
 *               end_time:
 *                 type: string
 *                 format: date-time
 *                 example: "2024-12-15T18:00:00+05:30"
 *               max_capacity:
 *                 type: integer
 *                 example: 100
 *               timezone:
 *                 type: string
 *                 example: "Asia/Kolkata"
 *     responses:
 *       201:
 *         description: Event created successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 message:
 *                   type: string
 *                 data:
 *                   $ref: '#/components/schemas/Event'
 *       400:
 *         description: Validation error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.post('/', validationRules.createEvent, eventController.createEvent);

/**
 * @swagger
 * /api/events:
 *   get:
 *     summary: Get all upcoming events
 *     tags: [Events]
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           minimum: 1
 *           default: 1
 *         description: Page number for pagination
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 100
 *           default: 10
 *         description: Number of events per page
 *       - in: query
 *         name: timezone
 *         schema:
 *           type: string
 *         description: Timezone for displaying event times
 *         example: "America/New_York"
 *     responses:
 *       200:
 *         description: Successfully retrieved events
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Event'
 *                 pagination:
 *                   type: object
 *                   properties:
 *                     page:
 *                       type: integer
 *                     limit:
 *                       type: integer
 *                     total:
 *                       type: integer
 *                     totalPages:
 *                       type: integer
 */
router.get('/', validationRules.getUpcomingEvents, eventController.getUpcomingEvents);

/**
 * @swagger
 * /api/events/{event_id}/register:
 *   post:
 *     summary: Register attendee for an event
 *     tags: [Events]
 *     parameters:
 *       - in: path
 *         name: event_id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Event ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - email
 *             properties:
 *               name:
 *                 type: string
 *                 example: "John Doe"
 *               email:
 *                 type: string
 *                 format: email
 *                 example: "john.doe@example.com"
 *     responses:
 *       201:
 *         description: Successfully registered for event
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 message:
 *                   type: string
 *                 data:
 *                   $ref: '#/components/schemas/Attendee'
 *       400:
 *         description: Event full or validation error
 *       404:
 *         description: Event not found
 *       409:
 *         description: Email already registered
 */
router.post('/:event_id/register', validationRules.registerAttendee, eventController.registerAttendee);

/**
 * @swagger
 * /api/events/{event_id}/attendees:
 *   get:
 *     summary: Get attendees for an event
 *     tags: [Events]
 *     parameters:
 *       - in: path
 *         name: event_id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Event ID
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           minimum: 1
 *           default: 1
 *         description: Page number for pagination
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 100
 *           default: 10
 *         description: Number of attendees per page
 *     responses:
 *       200:
 *         description: Successfully retrieved attendees
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Attendee'
 *                 pagination:
 *                   type: object
 *                   properties:
 *                     page:
 *                       type: integer
 *                     limit:
 *                       type: integer
 *                     total:
 *                       type: integer
 *                     totalPages:
 *                       type: integer
 *       404:
 *         description: Event not found
 */
router.get('/:event_id/attendees', validationRules.getEventAttendees, eventController.getEventAttendees);

module.exports = router;