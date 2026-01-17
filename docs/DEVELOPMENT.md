# Development Guide

Complete guide for setting up and working with the Life Tracker codebase.

## Prerequisites

### Required Software

| Software | Version | Installation |
|----------|---------|--------------|
| Node.js | 20+ LTS | [nodejs.org](https://nodejs.org/) or `winget install OpenJS.NodeJS.LTS` |
| pnpm | 9+ | `npm install -g pnpm` |
| Git | Latest | [git-scm.com](https://git-scm.com/) |

### Recommended VS Code Extensions

```json
// .vscode/extensions.json
{
  "recommendations": [
    "biomejs.biome",
    "bradlc.vscode-tailwindcss",
    "dbaeumer.vscode-eslint",
    "esbenp.prettier-vscode"
  ]
}
```

## Initial Setup

### 1. Clone and Install

```bash
# Clone the repository
git clone <repo-url>
cd LifetrackingV0

# Install all dependencies
pnpm install
```

### 2. Environment Configuration

```bash
# Create environment file
copy .env.example .env

# Edit .env with your settings
# JWT_SECRET should be a random string (32+ chars)
```

Generate a secure JWT secret:
```bash
# PowerShell
[Convert]::ToBase64String((1..32 | ForEach-Object { Get-Random -Maximum 256 }))

# Or use Node.js
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### 3. Database Setup

```bash
# Generate migration files from schema
pnpm db:generate

# Run migrations to create tables
pnpm db:migrate
```

### 4. Start Development

```bash
# Start both frontend and backend
pnpm dev
```

- Frontend: http://localhost:5173
- Backend: http://localhost:3000
- API: http://localhost:3000/api/v1

## Project Structure Explained

```
LifetrackingV0/
├── apps/
│   ├── backend/                 # Fastify API server
│   │   ├── src/
│   │   │   ├── config/env.ts    # Environment variables
│   │   │   ├── db/
│   │   │   │   ├── schema.ts    # Drizzle table definitions
│   │   │   │   ├── index.ts     # Database connection
│   │   │   │   ├── migrate.ts   # Migration runner
│   │   │   │   └── migrations/  # Generated SQL migrations
│   │   │   ├── routes/          # API route handlers
│   │   │   ├── middleware/      # Auth middleware
│   │   │   ├── app.ts           # Fastify app setup
│   │   │   └── index.ts         # Entry point
│   │   ├── drizzle.config.ts    # Drizzle Kit config
│   │   └── package.json
│   │
│   └── frontend/                # React PWA
│       ├── src/
│       │   ├── components/
│       │   │   ├── ui/          # shadcn/ui components
│       │   │   └── layout/      # Layout components
│       │   ├── pages/           # Route pages
│       │   ├── stores/          # Zustand stores
│       │   ├── lib/
│       │   │   ├── api.ts       # API client
│       │   │   └── utils.ts     # Utilities (cn, etc.)
│       │   ├── styles/
│       │   │   └── globals.css  # Tailwind + theme
│       │   ├── App.tsx          # Root component
│       │   └── main.tsx         # Entry point
│       ├── public/              # Static assets
│       ├── vite.config.ts       # Vite + PWA config
│       └── tailwind.config.js   # Tailwind config
│
├── packages/
│   └── shared/                  # Shared code
│       └── src/
│           ├── types/           # TypeScript interfaces
│           └── schemas/         # Zod validation schemas
│
├── docs/                        # Documentation
├── data/                        # SQLite database (gitignored)
└── package.json                 # Root workspace config
```

## Development Workflow

### Running Services

```bash
# All services (recommended)
pnpm dev

# Backend only
pnpm --filter @lifetracker/backend dev

# Frontend only
pnpm --filter @lifetracker/frontend dev
```

### Database Management

```bash
# After changing schema.ts, generate new migration
pnpm db:generate

# Apply migrations
pnpm db:migrate

# Open Drizzle Studio GUI to browse data
pnpm db:studio
```

### Code Quality

```bash
# Run linter
pnpm lint

# Fix auto-fixable issues
pnpm lint:fix

# Type check all packages
pnpm typecheck
```

## Making Changes

### Adding a New API Endpoint

1. **Define types** in `packages/shared/src/types/`
2. **Add Zod schema** in `packages/shared/src/schemas/`
3. **Create route** in `apps/backend/src/routes/`
4. **Register route** in `apps/backend/src/app.ts`

### Adding a New UI Component

1. **Check shadcn/ui** - https://ui.shadcn.com/
2. **Copy component** to `apps/frontend/src/components/ui/`
3. **Customize** with Tailwind classes

### Modifying Database Schema

1. Edit `apps/backend/src/db/schema.ts`
2. Run `pnpm db:generate`
3. Run `pnpm db:migrate`

## Debugging

### Backend Logs

The backend logs to console in development. Check for:
- Request/response logging
- Database queries (if enabled)
- Error stack traces

### Frontend Debugging

1. Open browser DevTools (F12)
2. Check Console for errors
3. Check Network tab for API calls
4. React DevTools for component state

### Database Inspection

```bash
# Open Drizzle Studio
pnpm db:studio
```

Or use SQLite CLI:
```bash
sqlite3 apps/backend/data/lifetracker.db
```

## Common Issues

### "pnpm: command not found"

```bash
npm install -g pnpm
```

### "db:migrate failed"

1. Check if `data/` directory exists
2. Verify migrations exist in `src/db/migrations/`
3. Check database path in `.env`

### "CORS error" in browser

1. Check `CORS_ORIGIN` in backend `.env`
2. Ensure frontend is running on expected port

### "Module not found" errors

```bash
# Clean and reinstall
rm -rf node_modules
rm -rf apps/*/node_modules
rm -rf packages/*/node_modules
pnpm install
```

### TypeScript errors in shared package

```bash
# Rebuild shared package
pnpm --filter @lifetracker/shared typecheck
```

## Building for Production

```bash
# Build all packages
pnpm build

# The built files will be in:
# - apps/backend/dist/
# - apps/frontend/dist/
```

### Running Production Build

```bash
# Set environment
set NODE_ENV=production

# Start backend (serves frontend too)
cd apps/backend
node dist/index.js
```

## Windows Service Installation

For running as a background service on Windows:

```bash
# Install node-windows
pnpm add -D node-windows

# Create install script (see scripts/install-service.ts)
# Run installation
pnpm tsx scripts/install-service.ts
```

## Testing

*(Testing infrastructure to be added)*

```bash
# Run tests
pnpm test

# Run with coverage
pnpm test --coverage
```

## Getting Help

1. Check this documentation
2. Search existing issues
3. Read the [Architecture docs](./ARCHITECTURE.md)
4. Check [Decision Records](./DECISIONS.md) for context
