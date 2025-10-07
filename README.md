# Alert Management System

A backend-only alert management system built with Node.js, Express, TypeScript, and PostgreSQL. The system implements clean OOP design patterns including Strategy, Observer, and State patterns.

## Features

### Admin Features
- Create, update, and archive alerts
- Configure alert visibility (organization, team, or user level)
- Set alert severity (INFO, WARNING, CRITICAL)
- Configure delivery types (IN-APP, EMAIL, SMS)
- Set reminder frequency (default: 2 hours)
- Set start and expiry times for alerts
- View all alerts with filtering by status and severity
- Access analytics dashboard

### End User Features
- Receive alerts based on visibility settings
- Mark alerts as read/unread
- Snooze alerts for the day
- View active and snoozed alerts
- Automatic reminders every 2 hours until snoozed or expired
- Next-day resumption of reminders if alert still active

### Analytics
- Total alerts created
- Alerts delivered vs. read
- Snooze counts per alert
- Breakdown by severity and delivery type
- Read and snooze rates

## Architecture

### Design Patterns

#### Strategy Pattern
Used for notification delivery channels. Each delivery type (IN-APP, EMAIL, SMS) implements the `NotificationStrategy` interface, making it easy to add new channels without modifying existing code.

**Files**: `server/models/notification-strategy.ts`

#### Observer Pattern
Implements pub/sub for alert notifications. Users subscribe to alerts and get notified when new alerts are sent.

**Files**: `server/models/alert-observer.ts`

#### State Pattern
Manages alert preference states (Unread, Read, Snoozed). Each state knows how to transition to other states and whether reminders can be sent.

**Files**: `server/models/alert-preference-state.ts`

### Project Structure

```
server/
├── config/
│   ├── database.ts       # Prisma client configuration
│   └── swagger.ts        # Swagger UI setup
├── controllers/
│   ├── admin-alert.controller.ts
│   ├── admin-user.controller.ts
│   ├── analytics.controller.ts
│   └── user-alert.controller.ts
├── middlewares/
│   ├── error-handler.ts  # Centralized error handling
│   └── validation.ts     # Zod validation middleware
├── models/
│   ├── alert-observer.ts          # Observer pattern
│   ├── alert-preference-state.ts  # State pattern
│   └── notification-strategy.ts   # Strategy pattern
├── openapi/
│   └── openapi.yaml      # OpenAPI 3 specification
├── prisma/
│   ├── schema.prisma     # Database schema
│   └── seed.ts           # Seed data
├── routes/
│   ├── admin.routes.ts
│   ├── analytics.routes.ts
│   └── user.routes.ts
├── schemas/
│   └── alert.schema.ts   # Zod validation schemas
├── services/
│   ├── alert.service.ts
│   ├── analytics.service.ts
│   ├── notification.service.ts
│   ├── reminder.service.ts
│   └── user-preference.service.ts
├── tests/
│   ├── alert-preference-state.test.ts
│   └── notification-strategy.test.ts
└── index.ts              # Application entry point
```

## Setup

### Prerequisites
- Node.js 18+
- PostgreSQL database

### Installation

1. Clone the repository
2. Install dependencies:
```bash
npm install
```

3. Configure environment variables:
```bash
cp .env.example .env
```

Edit `.env` and set your `DATABASE_URL`:
```
PORT=3000
NODE_ENV=development
DATABASE_URL=postgresql://user:password@localhost:5432/alert_system?schema=public
```

4. Generate Prisma client:
```bash
npx prisma generate --schema=server/prisma/schema.prisma
```

5. Run database migrations:
```bash
npx prisma migrate dev --schema=server/prisma/schema.prisma
```

6. Seed the database (optional):
```bash
npm run seed
```

### Running the Application

Development mode:
```bash
npm run dev
```

Production build:
```bash
npm run build
npm start
```

The server will start on `http://localhost:3000`

## API Documentation

Interactive API documentation is available at:
```
http://localhost:3000/docs
```

### Health Check
```
GET /health
```

### Admin Endpoints

#### Create Alert
```
POST /api/admin/alerts?adminId={adminUserId}
Content-Type: application/json

{
  "title": "System Maintenance",
  "message": "Scheduled maintenance window",
  "severity": "INFO",
  "deliveryType": "IN_APP",
  "reminderFrequency": 120,
  "startTime": "2025-10-07T10:00:00Z",
  "expiryTime": "2025-10-14T10:00:00Z",
  "visibility": {
    "scope": "ORGANIZATION"
  }
}
```

#### List All Alerts
```
GET /api/admin/alerts?status=ACTIVE&severity=CRITICAL
```

#### Update Alert
```
PUT /api/admin/alerts/{id}
Content-Type: application/json

{
  "title": "Updated Title",
  "status": "ARCHIVED"
}
```

#### Archive Alert
```
POST /api/admin/alerts/{id}/archive
```

#### Delete Alert
```
DELETE /api/admin/alerts/{id}
```

#### List Users
```
GET /api/admin/users
```

#### List Teams
```
GET /api/admin/teams
```

### User Endpoints

#### Get User's Alerts
```
GET /api/alerts?userId={userId}
```

#### Mark Alert as Read
```
POST /api/alerts/{id}/read?userId={userId}
```

#### Mark Alert as Unread
```
POST /api/alerts/{id}/unread?userId={userId}
```

#### Snooze Alert
```
POST /api/alerts/{id}/snooze?userId={userId}
```

#### Unsnooze Alert
```
POST /api/alerts/{id}/unsnooze?userId={userId}
```

#### Get Snoozed Alerts
```
GET /api/alerts/snoozed?userId={userId}
```

### Analytics Endpoints

#### Get System Analytics
```
GET /api/analytics
```

#### Get Alert-Specific Analytics
```
GET /api/analytics/alerts/{id}
```

## Reminder System

The reminder service runs automatically and:
- Checks for active alerts every 10 minutes
- Sends reminders based on the configured frequency (default: 2 hours)
- Respects snooze states (no reminders if snoozed)
- Automatically resets expired snoozes at the start of the next day
- Updates alert status when expiry time is reached

## Seed Data

The seed script creates:
- 4 teams: Engineering, Marketing, Sales, Support
- 6 users (1 admin, 5 regular users)
- 4 sample alerts:
  - Organization-wide maintenance alert (INFO)
  - Team-specific security alert (CRITICAL)
  - User-specific feature release (INFO)
  - Organization-wide performance warning (WARNING)

### Seed User IDs

Admin:
- ID: `650e8400-e29b-41d4-a716-446655440001`
- Email: `admin@example.com`

Regular Users:
- John Doe (Engineering): `650e8400-e29b-41d4-a716-446655440002`
- Jane Smith (Engineering): `650e8400-e29b-41d4-a716-446655440003`
- Bob Wilson (Marketing): `650e8400-e29b-41d4-a716-446655440004`
- Alice Johnson (Sales): `650e8400-e29b-41d4-a716-446655440005`
- Charlie Brown (Support): `650e8400-e29b-41d4-a716-446655440006`

## Testing

Run tests:
```bash
npm test
```

Tests include:
- Strategy pattern unit tests
- State pattern unit tests

## Error Handling

All errors follow a consistent JSON format:
```json
{
  "message": "Error description",
  "code": "ERROR_CODE",
  "details": {}
}
```

## Database Schema

The system uses 8 main tables:
- `users` - User accounts
- `teams` - Organizational teams
- `alerts` - Alert definitions
- `organization_alerts` - Organization-wide alert visibility
- `team_alerts` - Team-specific alert visibility
- `user_alerts` - User-specific alert visibility
- `user_alert_preferences` - User read/snooze state
- `notification_deliveries` - Notification delivery log

All tables have Row Level Security (RLS) enabled with appropriate policies.

## Future Enhancements

- Email delivery integration
- SMS delivery integration
- Custom reminder frequencies per alert
- Scheduled alerts (cron-based)
- Escalation policies
- Role-based access control
- Push notification support
- Webhook integrations

## License

MIT
