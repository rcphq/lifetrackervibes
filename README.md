# Life Tracker

A personal life-tracking Progressive Web App (PWA) designed to run on a Windows 11 mini home PC. Track habits, health metrics, journal entries, mood, and daily consumption (water, coffee, alcohol) - all with offline support and zero external paid services.

## Features

- **Habits & Goals** - Daily habit tracking with streaks and completion heatmaps
- **Health Metrics** - Track weight, sleep, exercise, and energy levels
- **Journal & Mood** - Daily journaling with 5-point mood scale
- **Consumption Tracking** - Monitor water, coffee, and alcohol intake (oz)
- **Offline-First** - Works without internet, syncs when connected
- **PWA** - Installable on any device, native-like experience

## Quick Start

### Prerequisites

- [Node.js 20+](https://nodejs.org/) (LTS recommended)
- [pnpm 9+](https://pnpm.io/) (`npm install -g pnpm`)

### Installation

```bash
# Clone the repository
git clone <your-repo-url>
cd LifetrackingV0

# Install dependencies
pnpm install

# Create environment file
copy .env.example .env

# Generate and run database migrations
pnpm db:generate
pnpm db:migrate

# Start development servers
pnpm dev
```

The app will be available at:
- **Frontend:** http://localhost:5173
- **Backend API:** http://localhost:3000

## Project Structure

```
LifetrackingV0/
├── apps/
│   ├── backend/          # Fastify API server
│   │   └── src/
│   │       ├── db/       # Drizzle schema & migrations
│   │       ├── routes/   # API endpoints
│   │       └── config/   # Environment config
│   └── frontend/         # React PWA
│       └── src/
│           ├── components/  # UI components (shadcn/ui)
│           ├── pages/       # Route pages
│           ├── stores/      # Zustand state
│           └── lib/         # Utilities & API client
├── packages/
│   └── shared/           # Shared types & Zod schemas
├── docs/                 # Documentation
└── data/                 # SQLite database (gitignored)
```

## Tech Stack

| Layer | Technology |
|-------|------------|
| **Backend** | Node.js, Fastify, Drizzle ORM, SQLite |
| **Frontend** | React 18, Vite, Tailwind CSS, shadcn/ui |
| **State** | Zustand (client), Dexie.js (offline) |
| **Auth** | JWT (self-hosted) |
| **PWA** | vite-plugin-pwa, Workbox |

## Available Commands

```bash
# Development
pnpm dev              # Start all services in dev mode
pnpm build            # Build for production

# Database
pnpm db:generate      # Generate migrations from schema
pnpm db:migrate       # Run pending migrations
pnpm db:studio        # Open Drizzle Studio GUI

# Code Quality
pnpm lint             # Run Biome linter
pnpm lint:fix         # Fix linting issues
pnpm typecheck        # TypeScript type checking
```

## Documentation

- [Architecture Overview](./docs/ARCHITECTURE.md)
- [API Reference](./docs/API.md)
- [Development Guide](./docs/DEVELOPMENT.md)
- [Architecture Decisions](./docs/DECISIONS.md)
- [Changelog](./docs/CHANGELOG.md)
- [Roadmap](./docs/ROADMAP.md)

## Deployment

This app is designed to run as a Windows service on a home mini PC:

1. Build the production bundle: `pnpm build`
2. Install as Windows service using `node-windows`
3. Access locally or remotely via [Tailscale](https://tailscale.com/)

See [Development Guide](./docs/DEVELOPMENT.md) for detailed deployment instructions.

## Contributing

1. Check [ROADMAP.md](./docs/ROADMAP.md) for planned features
2. Read [DEVELOPMENT.md](./docs/DEVELOPMENT.md) for setup
3. Follow the code style enforced by Biome
4. Document architectural decisions in [DECISIONS.md](./docs/DECISIONS.md)

## License

MIT License - see [LICENSE](./LICENSE) for details.
