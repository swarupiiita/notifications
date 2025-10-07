# System Architecture

## Overview

The Alert Management System is a backend-only service built with a clean OOP architecture following SOLID principles. The system demonstrates professional software engineering practices including design patterns, separation of concerns, and extensible architecture.

## Core Design Patterns

### 1. Strategy Pattern (Notification Delivery)

**Location**: `server/models/notification-strategy.ts`

**Purpose**: Provides a flexible way to switch between different notification delivery channels without modifying client code.

**Implementation**:
```typescript
interface NotificationStrategy {
  send(payload: NotificationPayload): Promise<boolean>;
  getType(): DeliveryType;
}

class InAppNotificationStrategy implements NotificationStrategy
class EmailNotificationStrategy implements NotificationStrategy
class SMSNotificationStrategy implements NotificationStrategy
```

**Benefits**:
- Open/Closed Principle: Open for extension (new channels), closed for modification
- Easy to add new delivery channels (Push, Slack, etc.)
- Each strategy is independently testable
- Runtime selection of notification method

### 2. Observer Pattern (Alert Subscriptions)

**Location**: `server/models/alert-observer.ts`

**Purpose**: Implements a pub/sub mechanism where users can subscribe to alerts and receive notifications when alerts are sent.

**Implementation**:
```typescript
interface AlertObserver {
  update(notification: NotificationPayload): Promise<void>;
  getUserId(): string;
}

class AlertNotifier implements AlertSubject {
  attach(observer: AlertObserver): void
  detach(observer: AlertObserver): void
  notify(notification: NotificationPayload): Promise<void>
}
```

**Benefits**:
- Loose coupling between alert system and notification receivers
- Dynamic subscription management
- Multiple observers can react to same alert
- Foundation for real-time notification systems

### 3. State Pattern (Alert Preferences)

**Location**: `server/models/alert-preference-state.ts`

**Purpose**: Manages the complex state transitions of user alert preferences (Unread → Read, Snoozed, etc.) with proper encapsulation.

**Implementation**:
```typescript
interface AlertPreferenceState {
  markAsRead(): AlertPreferenceState
  markAsUnread(): AlertPreferenceState
  snooze(until: Date): AlertPreferenceState
  unsnooze(): AlertPreferenceState
  canReceiveReminder(): boolean
}

class UnreadState implements AlertPreferenceState
class ReadState implements AlertPreferenceState
class SnoozedState implements AlertPreferenceState
```

**Benefits**:
- Encapsulates state-specific behavior
- Clear state transition rules
- Eliminates complex conditional logic
- Each state is independently testable

## Layered Architecture

```
┌─────────────────────────────────────┐
│        HTTP Layer (Express)         │
│  - Routes                           │
│  - Middleware (Validation, Errors)  │
└──────────────┬──────────────────────┘
               │
┌──────────────▼──────────────────────┐
│         Controllers                 │
│  - Request/Response handling        │
│  - Input validation coordination    │
└──────────────┬──────────────────────┘
               │
┌──────────────▼──────────────────────┐
│         Services (Business Logic)   │
│  - AlertService                     │
│  - NotificationService              │
│  - UserPreferenceService            │
│  - ReminderService                  │
│  - AnalyticsService                 │
└──────────────┬──────────────────────┘
               │
┌──────────────▼──────────────────────┐
│         Models (Domain Logic)       │
│  - Design Patterns Implementation   │
│  - Business Rules                   │
└──────────────┬──────────────────────┘
               │
┌──────────────▼──────────────────────┐
│      Data Access Layer (Prisma)     │
│  - Database queries                 │
│  - Transaction management           │
└─────────────────────────────────────┘
```

## Service Layer Design

### AlertService
**Responsibilities**:
- CRUD operations for alerts
- Visibility management (org/team/user)
- Alert targeting logic
- Lifecycle management (activate, archive, expire)

**Key Methods**:
- `createAlert()`: Creates alert and sets up visibility
- `getAlertTargetUsers()`: Resolves which users should receive the alert
- `getUserAlerts()`: Retrieves alerts relevant to a specific user

### NotificationService
**Responsibilities**:
- Notification delivery using Strategy pattern
- Delivery logging
- Observer pattern coordination

**Key Methods**:
- `sendNotification()`: Sends single notification using appropriate strategy
- `sendBulkNotifications()`: Batch notification sending
- `subscribeUser()`: Adds user as observer

### UserPreferenceService
**Responsibilities**:
- User preference management
- State pattern coordination
- Snooze logic

**Key Methods**:
- `markAsRead()`/`markAsUnread()`: State transitions
- `snoozeAlert()`: Snoozes until end of day
- `canReceiveReminder()`: Checks if user can receive reminder

### ReminderService
**Responsibilities**:
- Scheduled reminder processing
- Snooze expiry management
- Alert expiration

**Key Methods**:
- `processReminders()`: Main reminder processing loop
- `resetExpiredSnoozes()`: Resets snoozes at day boundaries
- `expireAlerts()`: Marks expired alerts

### AnalyticsService
**Responsibilities**:
- Aggregated metrics calculation
- Read/snooze rate analysis
- Alert effectiveness tracking

**Key Methods**:
- `getAnalytics()`: System-wide metrics
- `getAlertAnalytics()`: Per-alert statistics

## Data Model

### Core Entities

**Users**
- Identity and team membership
- Admin flag for permissions

**Teams**
- Organizational grouping
- Alert targeting boundary

**Alerts**
- Core alert definition
- Severity, delivery type, timing
- Status lifecycle (Active → Expired/Archived)

**Visibility Tables**
- `organization_alerts`: Organization-wide visibility
- `team_alerts`: Team-specific targeting
- `user_alerts`: Individual user targeting

**User Alert Preferences**
- Read/unread state
- Snooze state and expiry
- Last reminder timestamp

**Notification Deliveries**
- Audit log of all sent notifications
- Success/failure tracking

## Reminder System Architecture

### Scheduled Processing
- Runs every 10 minutes via node-cron
- Checks all active alerts
- Respects snooze states
- Updates last reminder timestamps

### Reminder Logic Flow
```
1. Find all active alerts
2. For each alert:
   a. Get target users
   b. Get user preferences
   c. Check if reminder needed:
      - Not snoozed OR snooze expired
      - Time since last reminder ≥ reminder_frequency
   d. Send notification
   e. Update last_reminder_at
3. Reset expired snoozes (daily)
4. Expire alerts past expiry_time
```

### Snooze Behavior
- Snooze duration: Until end of current day (23:59:59)
- Next day: Snooze automatically resets if alert still active
- User can manually unsnooze anytime

## Error Handling

### Consistent Error Format
```typescript
{
  message: string,
  code: string,
  details?: any
}
```

### Error Types
- **Validation Errors**: 400, from Zod schema validation
- **Not Found**: 404, resource doesn't exist
- **Conflict**: 409, duplicate resource (Prisma P2002)
- **Internal**: 500, unexpected errors

### Error Handling Middleware
Centralized error handler catches all errors and formats them consistently.

## Security Considerations

### RLS (Row Level Security)
- Enabled on all tables in Supabase
- Policies enforce data access based on user role
- Admin users: Full access to all data
- Regular users: Limited to their own data and assigned alerts

### Input Validation
- Zod schemas validate all inputs
- Type safety at runtime
- Clear validation error messages

## Extensibility Points

### Adding New Notification Channels
1. Create new strategy class implementing `NotificationStrategy`
2. Register in `NotificationStrategyFactory`
3. Add enum value to `DeliveryType`
4. No changes needed to existing code

### Adding New Reminder Frequencies
1. Make `reminderFrequency` configurable per alert
2. Scheduler checks frequency setting dynamically
3. No code changes to reminder logic

### Adding Authentication
1. Add JWT middleware
2. Extract user ID from token
3. Remove userId query parameters
4. Enforce RLS policies

### Adding Real-Time Notifications
1. Observer pattern already in place
2. Add WebSocket connection management
3. Call `subscribeUser()` on connection
4. Notifications automatically pushed to connected clients

## Testing Strategy

### Unit Tests
- Each design pattern tested independently
- Service methods tested with mocked dependencies
- State transitions verified

### Integration Tests
- API endpoint testing
- Database operations
- End-to-end workflows

### Test Coverage Areas
- Strategy pattern: All delivery types
- State pattern: All state transitions
- Observer pattern: Subscription management
- Service layer: Business logic
- Controllers: Request/response handling

## Performance Considerations

### Database Indexes
- Composite index on alerts (status, start_time, expiry_time)
- Index on user_alert_preferences (is_snoozed, snooze_until)
- Index on notification_deliveries (alert_id, user_id, delivered_at)

### Query Optimization
- Eager loading of related data
- Batch operations for bulk notifications
- Efficient user targeting queries

### Caching Opportunities (Future)
- Cache active alerts
- Cache user team memberships
- Cache alert target users

## Monitoring & Observability

### Logging
- Console logging for development
- Structured logging for production (add winston/pino)
- Error logging with stack traces

### Metrics to Track
- Alert creation rate
- Notification delivery success rate
- Reminder processing time
- Read/snooze rates
- API response times

## Deployment Considerations

### Environment Variables
- DATABASE_URL: PostgreSQL connection
- PORT: Server port
- NODE_ENV: development/production

### Database Migrations
- Managed by Prisma
- Version controlled in `prisma/migrations`
- Applied via `prisma migrate deploy`

### Scaling Strategy
- Horizontal scaling: Multiple API instances
- Reminder service: Single instance or distributed locking
- Database: Connection pooling, read replicas

## Future Enhancements

1. **Authentication & Authorization**
   - JWT-based auth
   - Role-based access control
   - API key management

2. **Advanced Delivery Channels**
   - Email (SendGrid, AWS SES)
   - SMS (Twilio)
   - Push notifications (FCM)
   - Slack/Teams webhooks

3. **Scheduling Enhancements**
   - Custom reminder frequencies
   - Scheduled alerts (cron-based)
   - Time zone support

4. **Escalation Policies**
   - Auto-escalate unread critical alerts
   - Notify managers after timeout
   - Severity-based escalation rules

5. **Advanced Analytics**
   - User engagement metrics
   - Alert effectiveness scoring
   - Delivery optimization recommendations

6. **Real-Time Features**
   - WebSocket support
   - Live notification push
   - Real-time alert updates

7. **Audit & Compliance**
   - Complete audit trail
   - Data retention policies
   - Export capabilities
