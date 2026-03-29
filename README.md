# DROANA Classroom

A full-stack online classroom and examination management platform built with Next.js 16, featuring real-time collaboration, automated test grading, and academic session management.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 16 (App Router, RSC) |
| Language | TypeScript (strict mode) |
| Styling | Tailwind CSS v4, Shadcn UI, Lucide Icons |
| Database | PostgreSQL + Prisma ORM v6 |
| Auth | NextAuth.js v5 (Auth.js) with Prisma Adapter |
| Real-time | Socket.io (separate Node.js server) |
| Storage | Uploadthing |
| Validation | Zod v4 |

## Features

### Virtual Classroom
- Schedule, start, and end classroom sessions
- Real-time participant tracking via Socket.io
- Collaborative whiteboard (Excalidraw placeholder)
- In-session chat with live updates

### Online Test Manager
- Question banks with multiple question types (MCQ, True/False, Short Answer, Essay, Fill-in-the-Blank)
- Pool-based deterministic question selection — each student gets a unique, reproducible set
- Server-side test timers (DB as source of truth, not client clocks)
- Auto-grading for objective questions, manual grading for essays
- Cron endpoint for auto-submitting expired attempts

### Course Management
- Course CRUD with ISR-cached catalog (`revalidate: 3600`)
- Student enrollment with automatic channel creation
- Course materials and documents

### Messaging & Bulletin Board
- Real-time messaging via Socket.io `/messaging` namespace
- Course channels, direct messages, group chats, bulletin boards
- Threaded replies, pinned messages, typing indicators
- Cursor-based pagination

### Academic Session Management
- Template-based sessions for one-click semester setup
- Deep clone with `prisma.$transaction` (courses, channels — not enrollments)

### Course Planner
- Monthly calendar view with navigation
- Auto-created events from test/classroom scheduling
- Event types: Class, Test, Assignment, Holiday, Custom

### Admin Panel
- Platform statistics dashboard
- User management with role assignment
- Role-based access control (Admin, Teacher, Student)

## Project Structure

```
src/
├── app/
│   ├── (auth)/              # Login, Register pages
│   ├── (dashboard)/         # All authenticated pages
│   │   ├── dashboard/       # Role-aware stats & quick actions
│   │   ├── courses/         # Catalog, create, detail, enroll
│   │   ├── tests/           # Test CRUD, question banks, test-taking UI
│   │   ├── classroom/       # Session list, live classroom
│   │   ├── messages/        # Channel list, real-time chat
│   │   ├── planner/         # Calendar view
│   │   ├── sessions/        # Academic session management
│   │   ├── admin/           # Admin dashboard & user management
│   │   └── profile/         # User profile
│   └── api/
│       ├── auth/            # NextAuth route handler
│       └── cron/            # Timer expiry endpoint
├── actions/                 # Server actions by domain
├── lib/
│   ├── prisma.ts            # Singleton PrismaClient
│   ├── auth.ts              # NextAuth config
│   ├── validators/          # Zod schemas per domain
│   └── test-engine/         # Pool selector, grader, timer, rules
├── components/
│   ├── ui/                  # Shadcn-style primitives
│   ├── layout/              # Sidebar, topbar, mobile nav
│   └── shared/              # Page header, empty state, role gate
├── hooks/                   # useCurrentUser, useCountdown, useDebounce
├── providers/               # Session, Socket, Theme, Toast
└── types/                   # Auth, test, socket events

socket-server/               # Standalone Socket.io server (port 3001)
└── src/
    ├── index.ts             # HTTP + Socket.io setup
    ├── middleware/auth.ts    # Session token validation
    └── namespaces/          # /classroom, /messaging handlers
```

## Getting Started

### Prerequisites
- Node.js 18+
- PostgreSQL database
- (Optional) Google OAuth credentials
- (Optional) Uploadthing account

### 1. Install dependencies

```bash
npm install
cd socket-server && npm install && cd ..
```

### 2. Configure environment

```bash
cp .env.example .env
```

Edit `.env` with your values:

```env
DATABASE_URL="postgresql://user:password@localhost:5432/droana_classroom"
AUTH_SECRET="your-secret-key"          # Generate with: openssl rand -base64 32
GOOGLE_CLIENT_ID=""                    # Optional
GOOGLE_CLIENT_SECRET=""                # Optional
UPLOADTHING_TOKEN=""                   # Optional
NEXT_PUBLIC_SOCKET_URL="http://localhost:3001"
```

### 3. Set up the database

```bash
npx prisma migrate dev --name init
npm run db:seed
```

### 4. Start the application

```bash
npm run dev
```

This runs both Next.js (port 3000) and the Socket.io server (port 3001) concurrently.

### Seed Credentials

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@droana.com | admin123 |
| Teacher | teacher@droana.com | teacher123 |
| Student | student1@droana.com | student123 |
| Student | student2@droana.com | student123 |

## Architecture Decisions

| Decision | Rationale |
|----------|-----------|
| Separate Socket.io process | Next.js serverless can't hold WebSocket connections |
| JSONB for test rules & question metadata | Avoids schema explosion for varying question types |
| Server-side TestTimer table | Client timers can be manipulated; DB is source of truth |
| Seeded deterministic randomization (mulberry32) | Idempotent test generation — student can reconnect safely |
| Session template cloning with `$transaction` | Atomic deep copy for one-click semester setup |
| Cron endpoint for timer expiry | Handles students who close browser without submitting |
| ISR only for course catalog | Other pages need fresh data; catalog benefits from caching |

## Prisma Schema Overview

18 models covering:
- **Auth**: Account, Session, VerificationToken (NextAuth adapter)
- **Users**: User with ADMIN/TEACHER/STUDENT roles
- **Academic**: AcademicSession (template/clone support), Course, Enrollment
- **Classroom**: ClassroomSession, ClassroomParticipant
- **Tests**: QuestionBank, Question, Test, TestQuestion, TestAttempt, TestTimer
- **Messaging**: Channel, ChannelMember, Message (threaded)
- **Documents**: Document (Uploadthing integration)
- **Calendar**: CalendarEvent

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start Next.js + Socket.io server |
| `npm run build` | Production build |
| `npm run start` | Start production server |
| `npm run db:migrate` | Run Prisma migrations |
| `npm run db:seed` | Seed database with test data |
| `npm run db:studio` | Open Prisma Studio |
| `npm run db:generate` | Generate Prisma client |

## License

MIT
