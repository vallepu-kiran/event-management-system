# Event Management System

A comprehensive full-stack event management system built with Node.js/Express backend and Next.js frontend, featuring real-time event creation, attendee registration, and capacity management with timezone handling.

## 🚀 Features

### Backend Features
- **RESTful API** with Express.js and SQLite database
- **Event Management**: Create events with location, time, and capacity constraints
- **Attendee Registration**: Register attendees with duplicate prevention and capacity checking
- **Timezone Support**: Events created in IST with dynamic timezone conversion
- **Input Validation**: Comprehensive validation using express-validator
- **Error Handling**: Meaningful error messages and proper HTTP status codes
- **API Documentation**: Swagger/OpenAPI documentation
- **Pagination**: Efficient pagination for attendee lists
- **Unit Tests**: Comprehensive test coverage with Jest

### Frontend Features
- **Modern UI**: Beautiful, responsive interface with gradient backgrounds and glass-morphism effects
- **Mobile-First Design**: Fully responsive layout that works perfectly on all devices
- **Advanced Components**: Interactive cards with hover effects, progress bars, and status indicators
- **Form Validation**: Client-side validation with Zod and React Hook Form
- **Real-time Updates**: Dynamic event lists and registration counts with loading states
- **Timezone Handling**: Event time display with timezone conversion
- **Toast Notifications**: Beautiful user feedback with Sonner
- **Dark Mode Support**: Full dark/light mode compatibility
- **Type Safety**: Complete TypeScript implementation
- **Performance Optimized**: Fast loading with Next.js 14 and Turbopack
- **Accessibility**: WCAG compliant with proper ARIA labels and keyboard navigation

## 🏗️ Architecture

### Backend Architecture
```
backend/
├── src/
│   ├── config/         # Database configuration
│   ├── controllers/    # Route controllers
│   ├── middleware/     # Validation middleware
│   ├── models/         # Sequelize models
│   ├── routes/         # API routes
│   ├── services/       # Business logic
│   └── app.js         # Express app setup
├── tests/             # Unit tests
└── server.js          # Server entry point
```

### Frontend Architecture
```
frontend/
├── src/
│   ├── app/           # Next.js app directory
│   ├── components/    # Reusable UI components
│   │   ├── forms/     # Form components
│   │   └── ui/        # Base UI components
│   ├── lib/           # Utilities and API client
│   └── types/         # TypeScript definitions
```

## 🔧 Installation & Setup

### Prerequisites
- Node.js (v18 or higher)
- npm or yarn

### Backend Setup

1. **Navigate to backend directory**
   ```bash
   cd backend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Environment Configuration**
   Create a `.env` file in the backend directory:
   ```env
   NODE_ENV=development
   PORT=3000
   BASE_URL=http://localhost:3000
   DB_PATH=./database.sqlite
   DEFAULT_TIMEZONE=Asia/Kolkata
   ```

4. **Start the backend server**
   ```bash
   # Development mode with auto-reload
   npm run dev
   
   # Production mode
   npm start
   ```

5. **Run tests**
   ```bash
   # Run all tests
   npm test
   
   # Run tests in watch mode
   npm run test:watch
   ```

The backend server will start on `http://localhost:3000`

API Documentation will be available at `http://localhost:3000/api/docs`

### Frontend Setup

1. **Navigate to frontend directory**
   ```bash
   cd frontend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Environment Configuration**
   Create a `.env.local` file in the frontend directory:
   ```env
   NEXT_PUBLIC_API_BASE_URL=http://localhost:3000/api
   ```

4. **Start the development server**
   ```bash
   npm run dev
   ```

The frontend will be available at `http://localhost:3001`

## 📚 API Documentation

### Endpoints

#### Events

**POST `/api/events`**
Create a new event

Request Body:
```json
{
  "name": "Tech Conference 2024",
  "location": "Mumbai Convention Center",
  "start_time": "2024-12-15T10:00:00+05:30",
  "end_time": "2024-12-15T18:00:00+05:30",
  "max_capacity": 100,
  "timezone": "Asia/Kolkata"
}
```

**GET `/api/events`**
Get all upcoming events

Query Parameters:
- `page`: Page number (default: 1)
- `limit`: Items per page (default: 10, max: 100)
- `timezone`: Timezone for displaying event times

**POST `/api/events/{event_id}/register`**
Register an attendee for an event

Request Body:
```json
{
  "name": "John Doe",
  "email": "john.doe@example.com"
}
```

**GET `/api/events/{event_id}/attendees`**
Get attendees for a specific event

Query Parameters:
- `page`: Page number (default: 1)
- `limit`: Items per page (default: 10, max: 100)

### Sample API Requests

#### Using cURL

1. **Create Event**
   ```bash
   curl -X POST http://localhost:3000/api/events \
     -H "Content-Type: application/json" \
     -d '{
       "name": "Tech Meetup",
       "location": "Bangalore Tech Park",
       "start_time": "2024-12-20T19:00:00+05:30",
       "end_time": "2024-12-20T21:00:00+05:30",
       "max_capacity": 50,
       "timezone": "Asia/Kolkata"
     }'
   ```

2. **Get Events**
   ```bash
   curl http://localhost:3000/api/events
   ```

3. **Register Attendee**
   ```bash
   curl -X POST http://localhost:3000/api/events/1/register \
     -H "Content-Type: application/json" \
     -d '{
       "name": "Alice Smith",
       "email": "alice.smith@example.com"
     }'
   ```

4. **Get Attendees**
   ```bash
   curl http://localhost:3000/api/events/1/attendees
   ```

## 🧪 Testing

The project includes comprehensive unit tests for all API endpoints:

```bash
cd backend
npm test
```

Test Coverage:
- ✅ Event creation with validation
- ✅ Upcoming events retrieval with pagination
- ✅ Attendee registration with duplicate prevention
- ✅ Capacity checking and overbooking prevention
- ✅ Attendee list retrieval with pagination
- ✅ Error handling and edge cases

## 🌐 Database Schema

### Events Table
- `id`: Primary key (auto-increment)
- `name`: Event name (string, required)
- `location`: Event location (string, required)
- `start_time`: Event start time (datetime, required)
- `end_time`: Event end time (datetime, required)
- `max_capacity`: Maximum attendees (integer, required)
- `timezone`: Event timezone (string, default: Asia/Kolkata)
- `created_at`: Creation timestamp
- `updated_at`: Update timestamp

### Attendees Table
- `id`: Primary key (auto-increment)
- `event_id`: Foreign key to Events table
- `name`: Attendee name (string, required)
- `email`: Attendee email (string, required, unique per event)
- `registration_time`: Registration timestamp
- `created_at`: Creation timestamp
- `updated_at`: Update timestamp

**Constraints:**
- Unique constraint on (event_id, email) to prevent duplicate registrations

## 🕒 Timezone Handling

The system handles timezones in the following way:

1. **Event Creation**: Events are created with a specified timezone (default: IST)
2. **Storage**: All times are stored in UTC in the database
3. **API Responses**: Times are converted to the event's original timezone
4. **Dynamic Display**: Frontend can request events in different timezones
5. **Timezone Support**: Supports major timezones including IST, EST, PST, GMT, etc.

## 🔒 Validation & Security

### Input Validation
- All API endpoints have comprehensive input validation
- Email format validation
- Date/time validation with future date requirements
- Capacity constraints (minimum 1)
- String length limits

### Security Features
- Helmet.js for security headers
- CORS configuration
- SQL injection prevention through Sequelize ORM
- Input sanitization and normalization

### Error Handling
- Meaningful HTTP status codes
- Detailed error messages for validation failures
- Graceful handling of edge cases:
  - Event not found
  - Duplicate registrations
  - Capacity exceeded
  - Past event registration attempts

## 📋 Assumptions & Design Decisions

1. **Single Event Type**: All events follow the same structure
2. **IST Default**: Default timezone is set to Asia/Kolkata (IST)
3. **Email Uniqueness**: One email per event (prevents multiple registrations)
4. **Future Events Only**: Only upcoming events are displayed in listings
5. **No Authentication**: Simplified for demo purposes (can be extended)
6. **SQLite Database**: Lightweight database for development (can be switched to PostgreSQL)

## 🚀 Deployment

### Backend Deployment
The backend can be deployed to any Node.js hosting platform:

1. **Railway/Render/Heroku**: Direct deployment from Git
2. **DigitalOcean/AWS**: Deploy with PM2 for process management
3. **Docker**: Containerized deployment (Dockerfile can be added)

### Frontend Deployment
The Next.js frontend can be deployed to:

1. **Vercel**: Optimized for Next.js (recommended)
2. **Netlify**: Static site deployment with API routes
3. **Railway/Render**: Full-stack deployment

### Environment Variables for Production
- Update API URLs to production endpoints
- Use PostgreSQL for production database
- Add proper CORS origins
- Configure proper security headers

## 🛠️ Development Notes

### Code Quality
- ESLint configuration for consistent code style
- TypeScript for type safety in frontend
- Comprehensive error handling
- Clean architecture with separation of concerns

### Performance Optimizations
- Database indexes on frequently queried fields
- Pagination for large datasets
- Optimized SQL queries with eager loading
- Frontend component memoization where appropriate

### Future Enhancements
- User authentication and authorization
- Event categories and filtering
- Email notifications for registrations
- Event updates and cancellation handling
- Analytics and reporting dashboard
- Mobile app with React Native

## 📝 License

This project is available for evaluation purposes as part of the Full Stack Developer Assignment.

## 👥 Support

For any questions or issues, please create an issue in the repository or contact the development team.

---

**Built with ❤️ using Node.js, Express, Next.js, and modern web technologies.**