# 🔔 Notifications Service — University Management System

A complete, drop-in NestJS module providing **in-app notifications**,
**FCM push notifications**, and **HTML email templates**, plus
**scheduled cron jobs** that turn academic/financial events into
notifications automatically.

---

## What's Included

```
src/
├── notifications/
│   ├── notification.entity.ts        # In-app notification (matches `notifications` table)
│   ├── fcm-token.entity.ts            # Device push tokens (matches `fcm_tokens` table)
│   ├── notification.dto.ts            # Request/response DTOs
│   ├── notifications.service.ts       # Core service + domain event helpers
│   ├── notification.processor.ts      # Bull queue worker (push + email)
│   ├── notifications.controller.ts    # REST endpoints
│   └── notifications.module.ts
│
├── firebase/
│   ├── firebase.service.ts            # FCM Admin SDK wrapper
│   └── firebase.module.ts
│
├── email/
│   ├── email.service.ts               # Nodemailer wrapper
│   ├── email-template.service.ts      # 9 HTML email templates
│   └── email.module.ts
│
├── scheduler/
│   └── notification-scheduler.service.ts  # Cron jobs (reminders)
│
├── common/
│   ├── guards/jwt-auth.guard.ts
│   └── decorators/current-user.decorator.ts
│
├── users/user.entity.ts               # Trimmed user entity stub
├── assignments/ enrollments/ payments/ meetings/   # Entity stubs for scheduler
└── app.module.example.ts              # Example wiring
```

> **Note on stub entities:** `assignments/`, `enrollments/`, `payments/`,
> and `meetings/` contain **trimmed entity stubs** used only so the
> scheduler compiles standalone. In your full monorepo, delete these
> stubs and point the scheduler's imports at your real entities from
> those modules (same table names, so no DB changes needed).

---

## REST API

| Method | Endpoint                          | Description                  |
|--------|-----------------------------------|-------------------------------|
| GET    | `/notifications`                  | My notifications (paginated, filterable) |
| GET    | `/notifications/unread-count`     | Unread count                  |
| PATCH  | `/notifications/:id/read`         | Mark one as read              |
| PATCH  | `/notifications/read-all`         | Mark all as read              |
| DELETE | `/notifications/:id`              | Delete a notification         |
| POST   | `/notifications/device-token`     | Register FCM device token     |

---

## Domain Event Helpers

Call these from anywhere in your app (e.g. inside the Enrollments or
Payments service) — they handle in-app + push + email automatically:

```ts
// When a lecturer submits a grade
await notificationsService.notifyGradePosted({
  studentId: enrollment.studentId,
  courseCode: course.code,
  courseTitle: course.title,
  gradeLetter: 'A',
  gradeNumeric: 95,
  offeringId: offering.id,
});

// When an assignment is graded
await notificationsService.notifyAssignmentGraded({
  studentId: submission.studentId,
  assignmentTitle: assignment.title,
  courseTitle: course.title,
  pointsAwarded: 85,
  maxPoints: 100,
  feedback: 'Great work, but check edge cases.',
  submissionId: submission.id,
});

// When Stripe webhook confirms payment
await notificationsService.notifyPaymentConfirmed({
  studentId: account.studentId,
  amount: 15000,
  currency: 'EGP',
  invoiceTitle: 'Tuition Fee — Spring 2025',
  invoiceId: invoice.id,
});

// When student affairs responds to a request
await notificationsService.notifyRequestUpdate({
  studentId: request.studentId,
  requestType: 'transcript',
  status: 'approved',
  note: 'Your transcript is ready for pickup at the registrar office.',
  requestId: request.id,
});
```

Available helpers: `notifyGradePosted`, `notifyAssignmentDue`,
`notifyAssignmentGraded`, `notifyPaymentDue`, `notifyPaymentConfirmed`,
`notifyMeetingScheduled`, `notifyRequestUpdate`, `notifyAnnouncement`.

---

## Email Templates

All templates share one responsive HTML layout (`email-template.service.ts`)
with your brand color/logo from `.env`. Included templates:

1. **gradePosted** — grade + course highlight box
2. **assignmentDue** — red due-date warning box
3. **assignmentGraded** — score + instructor feedback
4. **paymentDue** — amount + due date, "Pay Now" CTA
5. **paymentConfirmed** — green success confirmation
6. **meetingScheduled** — date/time/platform + "Join Meeting"
7. **requestUpdate** — color-coded status (approved/rejected/in review)
8. **otpCode** — large monospace OTP code for password reset
9. **welcome** — new account credentials + login CTA
10. **generic** — fallback for any notification type

---

## Scheduled Jobs (Cron)

| Job | Schedule | Action |
|-----|----------|--------|
| `remindUpcomingAssignments` | Every hour | Notifies students 24h & 1h before assignment due dates |
| `flagOverdueInvoices` | Daily 06:00 | Marks invoices `overdue` + notifies students |
| `remindUpcomingInvoices` | Daily 08:00 | Notifies students of invoices due in 3 days |
| `remindUpcomingMeetings` | Every 5 min | "Starting soon" reminder 15–20 min before meeting |

Requires `ScheduleModule.forRoot()` in `AppModule` (see `app.module.example.ts`).

---

## Setup

```bash
npm install
cp .env.example .env
# Fill in SMTP + Firebase credentials in .env

# Make sure Redis is running (for Bull queue)
docker run -d -p 6379:6379 redis:7-alpine

# Merge NotificationsModule into your AppModule
# (see app.module.example.ts for the full wiring)
```

### Firebase Setup
1. Go to **Firebase Console → Project Settings → Service Accounts**
2. Click **Generate New Private Key** → downloads a JSON file
3. Copy `project_id`, `client_email`, and `private_key` into `.env`

### SMTP Setup (SendGrid example)
1. Create a SendGrid API key with "Mail Send" permission
2. Set `SMTP_USER=apikey` and `SMTP_PASS=<your_api_key>`

---

## Integration Checklist

- [ ] Run DB migrations (Phase 1) — `notifications` and `fcm_tokens` tables must exist
- [ ] Set Firebase + SMTP credentials in `.env`
- [ ] Ensure Redis is running for the Bull queue
- [ ] Replace stub entities in `assignments/`, `enrollments/`, `payments/`, `meetings/`
      with real ones from their owning modules
- [ ] Call `notify*()` helpers from your business logic (grading, payments, etc.)
- [ ] Frontend: call `POST /notifications/device-token` after FCM token obtained
- [ ] Frontend: poll or socket-subscribe to `/notifications/unread-count` for badge
