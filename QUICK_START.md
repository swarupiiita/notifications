# Quick Start Guide

This guide will help you get the Alert Management System up and running quickly.

## Option 1: Using Supabase (Recommended)

1. **Install dependencies**
```bash
npm install
```

2. **Generate Prisma Client**
```bash
npx prisma generate --schema=server/prisma/schema.prisma
```

3. **Set up the database**

The `.env` file is already configured with Supabase credentials. You need to run the migration manually by copying the SQL from `server/utils/db-setup.sql` and executing it in your Supabase SQL editor, OR use the Prisma migration commands once the database is accessible.

4. **Seed the database** (optional)
```bash
npm run seed
```

5. **Run the application**
```bash
npm run dev
```

The API will be available at `http://localhost:3000`

## Option 2: Using Docker Compose (Local PostgreSQL)

1. **Update .env file**
```bash
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/alert_system?schema=public
```

2. **Start services**
```bash
docker-compose up -d
```

This will:
- Start a PostgreSQL database on port 5432
- Build and start the application on port 3000
- Automatically run migrations

3. **Seed the database** (optional)
```bash
npm run seed
```

## Testing the API

### 1. Health Check
```bash
curl http://localhost:3000/health
```

Expected response:
```json
{"status":"ok"}
```

### 2. View API Documentation
Open your browser and navigate to:
```
http://localhost:3000/docs
```

### 3. Get All Users (using seed data)
```bash
curl http://localhost:3000/api/admin/users
```

### 4. Get User's Alerts
```bash
curl "http://localhost:3000/api/alerts?userId=650e8400-e29b-41d4-a716-446655440002"
```

### 5. Create a New Alert
```bash
curl -X POST "http://localhost:3000/api/admin/alerts?adminId=650e8400-e29b-41d4-a716-446655440001" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Test Alert",
    "message": "This is a test alert",
    "severity": "INFO",
    "deliveryType": "IN_APP",
    "startTime": "2025-10-07T00:00:00Z",
    "visibility": {
      "scope": "ORGANIZATION"
    }
  }'
```

### 6. Mark Alert as Read
```bash
curl -X POST "http://localhost:3000/api/alerts/{alertId}/read?userId=650e8400-e29b-41d4-a716-446655440002"
```

### 7. Snooze Alert
```bash
curl -X POST "http://localhost:3000/api/alerts/{alertId}/snooze?userId=650e8400-e29b-41d4-a716-446655440002"
```

### 8. Get Analytics
```bash
curl http://localhost:3000/api/analytics
```

## Seed Data Users

After running the seed script, you can use these user IDs:

**Admin User:**
- ID: `650e8400-e29b-41d4-a716-446655440001`
- Email: `admin@example.com`

**Regular Users:**
- John Doe (Engineering): `650e8400-e29b-41d4-a716-446655440002`
- Jane Smith (Engineering): `650e8400-e29b-41d4-a716-446655440003`
- Bob Wilson (Marketing): `650e8400-e29b-41d4-a716-446655440004`
- Alice Johnson (Sales): `650e8400-e29b-41d4-a716-446655440005`
- Charlie Brown (Support): `650e8400-e29b-41d4-a716-446655440006`

## Key Features to Test

1. **Alert Creation with Different Visibility Scopes**
   - Organization-wide
   - Team-specific
   - User-specific

2. **Alert Lifecycle**
   - Create alert
   - View active alerts
   - Mark as read/unread
   - Snooze for the day
   - Archive alert

3. **Reminder System**
   - The system checks every 10 minutes for reminders
   - Reminders are sent every 2 hours (default)
   - Snoozed alerts don't receive reminders
   - Snooze resets at start of next day

4. **Analytics**
   - System-wide metrics
   - Per-alert analytics
   - Read/snooze rates

## Troubleshooting

### Database Connection Issues
- Verify DATABASE_URL in .env
- Check if PostgreSQL is running
- Ensure database exists

### Build Errors
```bash
npm run build
```
Check for TypeScript compilation errors

### Prisma Client Issues
```bash
npx prisma generate --schema=server/prisma/schema.prisma
```

### Port Already in Use
Change PORT in .env file or stop the process using port 3000

## Next Steps

1. Explore the Swagger documentation at `/docs`
2. Review the OOP design patterns in the codebase
3. Run tests: `npm test`
4. Extend functionality (add email/SMS delivery, custom reminder frequencies, etc.)
