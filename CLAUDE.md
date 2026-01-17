# Life Tracker - Personal Life Tracking PWA

> **For LLMs**: This file provides context for AI assistants working on this codebase. See linked documentation for deeper details.

## Documentation Index

| Document | Purpose |
|----------|---------|
| [README.md](./README.md) | Quick start and overview |
| [docs/ARCHITECTURE.md](./docs/ARCHITECTURE.md) | System design, data flow, schemas |
| [docs/API.md](./docs/API.md) | API endpoint reference |
| [docs/DEVELOPMENT.md](./docs/DEVELOPMENT.md) | Dev setup and workflow |
| [docs/DECISIONS.md](./docs/DECISIONS.md) | Architecture Decision Records (ADRs) |
| [docs/CHANGELOG.md](./docs/CHANGELOG.md) | Version history |
| [docs/ROADMAP.md](./docs/ROADMAP.md) | Planned features and TODOs |

## Current Status

**Phase:** MVP Foundation (Phase 1 in progress)

**What's Working:**
- Monorepo structure with pnpm workspaces
- Backend API (Fastify) with all CRUD endpoints
- Frontend (React/Vite) with basic pages
- SQLite database with Drizzle ORM
- JWT authentication
- PWA manifest configured
- Date navigation on all logging pages
- Trend line charts on all logging pages
- Flexoki color scheme (light/dark)

**Not Yet Implemented:**
- Offline mode (Dexie IndexedDB)
- Habit streaks calculation
- Settings page
- Windows service installation script

## Known Issues

1. Database path handling on Windows needs absolute paths
2. No automated tests yet
3. Error handling is basic (needs toast notifications)
4. Loading states are placeholder text, not skeletons

## Recent Changes

- Added date navigation to Consumption, Health, and Habits pages
- Added trend line charts (Recharts) to all logging pages
- Updated color scheme to Flexoki (warm, readable palette)
- Changed default consumption type to Coffee
- Created reusable DateNavigator and TrendChart components
- Added backend endpoint for consumption by date

---

## Project Overview
A lightweight, offline-first PWA for personal life tracking running on a Windows 11 mini home PC. Single user focused with potential for future expansion.

## Tech Stack

### Backend
- **Runtime**: Node.js 20 LTS
- **Framework**: Fastify (fast, low memory footprint)
- **Database**: SQLite via better-sqlite3 (zero config, file-based)
- **ORM**: Drizzle ORM (type-safe, lightweight)
- **Auth**: jose JWT library (self-hosted, no external deps)

### Frontend
- **Framework**: React 18 + TypeScript
- **Build Tool**: Vite 5
- **Styling**: Tailwind CSS 3
- **UI Components**: shadcn/ui (copy-paste, fully customizable)
- **State**: Zustand
- **Offline Storage**: Dexie.js (IndexedDB)
- **PWA**: vite-plugin-pwa

### Dev Tools
- **Package Manager**: pnpm (monorepo workspaces)
- **Linting/Formatting**: Biome
- **Testing**: Vitest

## Project Structure
```
packages/shared/     - Shared types and Zod schemas
apps/backend/        - Fastify API server
apps/frontend/       - React PWA
scripts/             - Backup, service installation
data/                - SQLite database (gitignored)
```

## Key Commands
```bash
pnpm dev             # Start both backend and frontend in dev mode
pnpm build           # Build for production
pnpm lint            # Run Biome linter
pnpm db:migrate      # Run database migrations
pnpm db:studio       # Open Drizzle Studio for DB inspection
pnpm backup          # Backup database to OneDrive
```

## Features
- **Habits**: Daily tracking, streaks, completion heatmaps
- **Goals**: Long-term objectives linked to habits
- **Health**: Weight, sleep, exercise, energy metrics
- **Journal**: Daily entries with 5-point mood scale
- **Consumption**: Water/coffee/alcohol tracking (oz)

## Design Guidelines
- Use shadcn/ui components (not generic libraries)
- Flexoki color palette defined in globals.css (warm, readable colors)
  - Primary: Purple, Secondary: Cyan, Accent: Orange
- Mobile-first responsive design
- Offline-first: all features work without internet
- Micro-interactions and satisfying animations for completions
- Dark mode support via CSS variables

## Architecture Decisions
- **SQLite over Postgres**: Single user, no external dependencies, perfect for home server
- **Fastify over Express**: 2x faster, lower memory for mini PC
- **shadcn/ui over MUI/Chakra**: Full customization, no package bloat
- **Dexie for offline**: Better DX than raw IndexedDB, sync-friendly
- **pnpm workspaces**: Simple monorepo without Turborepo complexity

## API Standards
- All endpoints under `/api/v1/`
- JWT authentication (single user, self-hosted)
- RESTful conventions
- Zod validation for request/response schemas

## Code Standards
- TypeScript throughout (strict mode)
- Biome for linting and formatting
- Keep components small and focused
- Shared types between frontend and backend via packages/shared

## Deployment
- Runs as Windows service via node-windows
- Auto-starts on boot
- Memory limited to 256MB
- Access via Tailscale for secure remote access
- Daily backups to OneDrive via scheduled task

## Free Services Used
- Tailscale (remote access) - 100 devices free
- OneDrive (backups) - existing subscription
- Web Push API (notifications) - browser-native

## Environment Variables
```
JWT_SECRET=           # Random string for JWT signing
PORT=3000             # Backend port
NODE_ENV=production   # Or development
ONEDRIVE_PATH=        # Path to OneDrive backup folder (optional)
```

---

## LLM Context Tips

**When adding new features:**
1. Check `docs/ROADMAP.md` for planned features
2. Add types to `packages/shared/src/types/`
3. Add Zod schemas to `packages/shared/src/schemas/`
4. Follow existing patterns in `apps/backend/src/routes/`
5. Use shadcn/ui components from `apps/frontend/src/components/ui/`

**When making architecture decisions:**
1. Document in `docs/DECISIONS.md` using the ADR format
2. Update this file's "Recent Changes" section

**Key files to understand the codebase:**
- `apps/backend/src/db/schema.ts` - Database structure
- `apps/backend/src/app.ts` - API route registration
- `apps/frontend/src/App.tsx` - Frontend routing
- `apps/frontend/src/styles/globals.css` - Theme/colors
- `packages/shared/src/types/` - All TypeScript interfaces

**Code style:**
- Biome for linting/formatting (not ESLint)
- Functional components with hooks (no class components)
- Zustand for state (not Redux)
- Tailwind CSS (no CSS-in-JS)
