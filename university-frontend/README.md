# 🎓 University Portal — Next.js Frontend

A complete, role-aware Next.js 14 (App Router) frontend for the
University Management System API, with a distinctive **"academic
ledger"** design language: stamped seal badges, ink/gold/paper
palette, and a serif display typeface that gives the whole product the
feel of an official university record book.

---

## Design System

| Token | Value | Use |
|-------|-------|-----|
| `ink` | `#1C2541` | Headings, sidebar, primary text |
| `paper` | `#F7F4ED` | Page background |
| `gold` | `#C8932B` | Accents, active states, "seal" badges |
| `forest` | `#2F5D50` | Success / paid / approved |
| `rose` | `#B5483D` | Alerts / overdue / rejected |
| `navy-*` | — | Sidebar shades, hover states |

**Typefaces:** Fraunces (display/headings), Inter (body/UI), IBM Plex
Sans Arabic (RTL content), JetBrains Mono (codes, seals, amounts).

**Signature element:** the `.seal` class — a monospace, slightly
rotated "stamped" badge used for course codes, grades, invoice
statuses, and request statuses throughout the app. It echoes the
ledger/stamp metaphor used on the login page hero.

---

## Project Structure

```
src/
├── app/
│   ├── (auth)/
│   │   ├── layout.tsx              # Split layout w/ ledger hero
│   │   ├── login/
│   │   ├── register/
│   │   └── forgot-password/        # OTP-based reset flow
│   │
│   ├── (dashboard)/
│   │   ├── layout.tsx              # Sidebar + topbar shell, auth guard
│   │   ├── dashboard/              # Role-aware home (student vs staff)
│   │   ├── courses/
│   │   │   ├── page.tsx            # Catalog with search/filter
│   │   │   └── [id]/
│   │   │       ├── page.tsx        # Course detail + sections
│   │   │       └── offerings/[offeringId]/  # Tabs: lectures, assignments, students, attendance
│   │   ├── enrollments/my/         # Transcript, GPA, grades
│   │   ├── assignments/
│   │   │   ├── page.tsx            # Pending assignments
│   │   │   └── [id]/               # Submission / grading
│   │   ├── schedule/                # Weekly calendar grid
│   │   ├── meetings/                # Zoom/Jitsi meeting list
│   │   ├── messaging/               # Real-time chat (Socket.io)
│   │   │   ├── layout.tsx          # Split conversation list + thread
│   │   │   └── [id]/
│   │   ├── payments/my/
│   │   │   ├── page.tsx            # Account balance + invoices
│   │   │   └── invoices/[id]/      # Invoice detail + Stripe checkout
│   │   ├── student-affairs/
│   │   │   ├── page.tsx            # My requests / all requests (staff)
│   │   │   ├── new/                 # Submit new request
│   │   │   └── [id]/                # Tracking timeline + staff response
│   │   ├── notifications/           # Notification center
│   │   └── profile/                  # Avatar, info, password
│   │
│   ├── layout.tsx                   # Root layout, fonts, providers
│   └── page.tsx                     # Redirects to /dashboard or /login
│
├── components/
│   ├── ui/                          # Button, Input, Card, Seal, Tabs…
│   ├── layout/                      # Sidebar, Topbar
│   └── dashboard/                   # AnnouncementsFeed, UpcomingSchedule
│
├── lib/
│   ├── api-client.ts                # Axios + auto token refresh
│   ├── auth-store.ts                # Zustand auth state
│   ├── providers.tsx                # React Query + auth bootstrap
│   └── nav-config.ts                # Role-based sidebar nav items
│
├── hooks/
│   └── use-chat-socket.ts           # Socket.io `/chat` namespace hook
│
├── types/index.ts                   # Shared types mirroring API schema
└── styles/globals.css               # Design tokens, seal styles, RTL
```

---

## Role-Based Navigation

The sidebar (`lib/nav-config.ts`) filters items using the same
role hierarchy as the backend:

```
student → teaching_asst → lecturer → assistant_prof → professor
       → student_affairs → accountant → it_support
       → dept_head → faculty_dean → super_admin
```

- **Students** see: Dashboard, Courses, My Grades, Assignments,
  Schedule, Meetings, Messages, Payments, Student Affairs, Notifications
- **Staff (lecturer+)** additionally see grading/attendance tabs on
  course offerings
- **Dept Head+** see Users, Departments
- **Accountant+** see Reports

---

## Key Features Implemented

- **Auth** — login, register, forgot/reset password (OTP flow),
  auto-refresh access tokens via Axios interceptors
- **Dashboard** — different widgets for students (GPA, active courses,
  pending assignments, balance) vs staff (offerings, student counts)
- **Courses** — searchable catalog → course detail → offering detail
  with tabs (Lectures & Materials, Assignments, Students, Attendance)
- **Grades/Transcript** — GPA by semester, completed courses table with
  color-coded grade seals
- **Assignments** — student submission flow (file upload + notes),
  staff submission list with grading status
- **Schedule** — weekly calendar grid with color-coded course blocks
- **Messaging** — real-time chat via Socket.io (`send_message`,
  `typing`, `new_message`, `user_typing` events), conversation list
  with unread badges
- **Payments** — account balance, outstanding invoices, invoice detail
  with Stripe Checkout redirect
- **Student Affairs** — submit requests (8 types), tracking timeline,
  staff response form
- **Notifications** — list with mark-as-read / mark-all-read, deep
  links via `actionUrl`
- **Profile** — avatar upload, edit info, change password

---

## Setup

```bash
npm install
cp .env.example .env.local
# Point NEXT_PUBLIC_API_URL at your running NestJS API

npm run dev
```

Visit `http://localhost:3001` (or whatever port Next.js picks).

### Backend Integration Notes

- All API calls assume the response envelope `{ success, data, message, meta }`
  produced by the backend's `TransformInterceptor` (see `lib/api-client.ts`'s
  `ApiResponse<T>` type).
- Auth tokens are stored in cookies (`access_token`, `refresh_token`) and
  refreshed automatically on 401 via `/auth/refresh`.
- Socket.io connects to `${NEXT_PUBLIC_SOCKET_URL}/chat` with the access
  token passed as `auth.token` — make sure your Socket.io gateway validates
  this in its handshake.

---

## Extending

- **RTL/Arabic**: `globals.css` includes `[dir="rtl"]` rules and an
  Arabic font (`--font-arabic`). Toggle `<html dir="rtl">` and swap
  labels to `labelAr` / `nameAr` fields (already present on most types).
- **New role-gated pages**: add to `NAV_ITEMS` in `lib/nav-config.ts`
  with `minRole` or `exactRoles`.
- **New seal colors**: extend the `SealColor` type and `sealColors` map
  in `components/ui/card.tsx`.
