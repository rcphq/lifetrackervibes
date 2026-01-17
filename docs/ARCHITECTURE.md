# Architecture Overview

## System Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        Client Devices                           │
│  (Browser / PWA on Desktop, Mobile, Tablet)                    │
└─────────────────────────────────────────────────────────────────┘
                              │
                              │ HTTPS (Tailscale / Local)
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                     Windows 11 Mini PC                          │
│  ┌───────────────────────────────────────────────────────────┐  │
│  │                    Fastify Backend                        │  │
│  │  ┌─────────┐ ┌─────────┐ ┌─────────┐ ┌─────────────────┐ │  │
│  │  │  Auth   │ │ Habits  │ │ Health  │ │   Consumption   │ │  │
│  │  │ Routes  │ │ Routes  │ │ Routes  │ │     Routes      │ │  │
│  │  └────┬────┘ └────┬────┘ └────┬────┘ └────────┬────────┘ │  │
│  │       │           │           │               │          │  │
│  │       └───────────┴───────────┴───────────────┘          │  │
│  │                          │                                │  │
│  │                   ┌──────┴──────┐                        │  │
│  │                   │ Drizzle ORM │                        │  │
│  │                   └──────┬──────┘                        │  │
│  │                          │                                │  │
│  │                   ┌──────┴──────┐                        │  │
│  │                   │   SQLite    │                        │  │
│  │                   │  (WAL mode) │                        │  │
│  │                   └─────────────┘                        │  │
│  └───────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
```

## Data Flow

### Online Mode
```
User Action → React Component → Zustand Store → API Client → Fastify → Drizzle → SQLite
                                                    ↓
                                              Response
                                                    ↓
                                   API Client → Zustand Store → UI Update
```

### Offline Mode (Planned)
```
User Action → React Component → Zustand Store → Dexie (IndexedDB)
                                                    │
                                              Sync Queue
                                                    │
                                    (When online) → API Client → Server
```

## Database Schema

### Core Tables

```
┌─────────────────┐     ┌─────────────────┐
│     users       │     │     habits      │
├─────────────────┤     ├─────────────────┤
│ id (PK)         │◄────│ user_id (FK)    │
│ username        │     │ id (PK)         │
│ password_hash   │     │ name            │
│ settings (JSON) │     │ description     │
│ created_at      │     │ icon            │
└─────────────────┘     │ color           │
                        │ category        │
                        │ frequency       │
                        │ target_days     │
                        │ is_archived     │
                        │ sort_order      │
                        └────────┬────────┘
                                 │
                                 ▼
                        ┌─────────────────┐
                        │  habit_entries  │
                        ├─────────────────┤
                        │ id (PK)         │
                        │ habit_id (FK)   │
                        │ date            │
                        │ completed       │
                        │ notes           │
                        └─────────────────┘

┌─────────────────┐     ┌─────────────────┐
│ health_metrics  │     │ journal_entries │
├─────────────────┤     ├─────────────────┤
│ id (PK)         │     │ id (PK)         │
│ user_id (FK)    │     │ user_id (FK)    │
│ type            │     │ date            │
│ value           │     │ content         │
│ secondary_value │     │ mood (1-5)      │
│ unit            │     │ mood_note       │
│ date            │     │ tags (JSON)     │
│ time            │     │ is_private      │
│ notes           │     │ weather_note    │
└─────────────────┘     │ location        │
                        └─────────────────┘

┌─────────────────────┐     ┌─────────────────────┐
│ consumption_entries │     │  consumption_goals  │
├─────────────────────┤     ├─────────────────────┤
│ id (PK)             │     │ id (PK)             │
│ user_id (FK)        │     │ user_id (FK)        │
│ type (water/coffee/ │     │ type                │
│      alcohol)       │     │ daily_target        │
│ amount (oz)         │     │ daily_limit         │
│ subtype             │     │ weekly_limit        │
│ timestamp           │     │ is_active           │
│ notes               │     └─────────────────────┘
└─────────────────────┘
```

## API Route Structure

```
/api/v1/
├── auth/
│   ├── POST   /register     # Create account
│   ├── POST   /login        # Get JWT token
│   ├── GET    /me           # Get current user
│   └── PATCH  /settings     # Update settings
│
├── habits/
│   ├── GET    /             # List all habits
│   ├── POST   /             # Create habit
│   ├── GET    /:id          # Get habit
│   ├── PATCH  /:id          # Update habit
│   ├── DELETE /:id          # Archive habit
│   ├── GET    /:id/entries  # Get entries for habit
│   └── POST   /entries      # Create/update entry
│
├── health/
│   ├── GET    /             # List metrics (with filters)
│   ├── GET    /latest       # Latest of each type
│   ├── POST   /             # Log metric
│   └── DELETE /:id          # Delete metric
│
├── journal/
│   ├── GET    /             # List entries
│   ├── GET    /date/:date   # Get by date
│   ├── GET    /:id          # Get by ID
│   ├── POST   /             # Create entry
│   ├── PATCH  /:id          # Update entry
│   ├── DELETE /:id          # Delete entry
│   └── GET    /moods        # Mood history
│
└── consumption/
    ├── GET    /             # List entries
    ├── GET    /today        # Today's summary
    ├── POST   /             # Quick add
    ├── DELETE /:id          # Delete entry
    ├── GET    /goals        # Get goals
    └── PUT    /goals/:type  # Update goal
```

## Frontend Component Hierarchy

```
App
├── Routes
│   ├── /login → Login
│   └── / → Layout (authenticated)
│       ├── Sidebar (desktop)
│       ├── MobileNav (mobile)
│       └── Outlet
│           ├── / → Dashboard
│           │   ├── QuickActions
│           │   ├── WaterProgress
│           │   ├── HabitsProgress
│           │   ├── ConsumptionSummary
│           │   └── MoodCard
│           ├── /habits → Habits
│           │   └── HabitCard (per habit)
│           ├── /health → Health
│           │   └── MetricCard (per type)
│           ├── /journal → Journal
│           │   ├── DateNavigator
│           │   ├── MoodSelector
│           │   └── JournalEditor
│           └── /consumption → Consumption
│               ├── TypeSelector
│               ├── ProgressCard
│               ├── QuickAdd
│               └── EntriesList
```

## Security Model

### Authentication
- JWT tokens with 30-day expiration
- Tokens stored in localStorage
- Passwords hashed with bcrypt (12 rounds)

### Authorization
- All `/api/v1/*` routes (except auth) require valid JWT
- User ID extracted from JWT payload
- All queries filtered by `user_id`

### Network Security
- Local network only by default
- Remote access via Tailscale (encrypted)
- CORS configured for frontend origin

## Performance Optimizations

### SQLite
- WAL (Write-Ahead Logging) mode for concurrent reads
- 64MB cache size
- Memory-mapped I/O enabled
- Synchronous mode set to NORMAL

### Backend
- Fastify (2-3x faster than Express)
- Response compression (gzip)
- Memory limited to 256MB for mini PC

### Frontend
- Vite for fast HMR in development
- Tree-shaking for minimal bundle
- Service worker caching for PWA
