# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added
- Date navigation on Consumption, Health, and Habits pages
- Trend line charts on all logging pages (Consumption, Health, Habits, Journal)
- Reusable DateNavigator component for navigating between dates
- Reusable TrendChart component using Recharts
- Backend endpoint `/consumption/date/:date` for historical consumption data
- Time range selector (7D, 30D, 90D) on trend charts

### Changed
- Updated color scheme to Flexoki palette (warm, readable colors)
- Changed default consumption type from Water to Coffee
- Reordered consumption types: Coffee, Water, Alcohol

### Technical Decisions
- Chose Flexoki color scheme for better readability and warmth (see DECISIONS.md)

---

## [0.1.0] - 2025-01

### Added
- Initial project structure with pnpm monorepo
- Shared types package (`@lifetracker/shared`) with Zod schemas
- Backend API with Fastify and Drizzle ORM
  - Authentication endpoints (register, login, me)
  - Habits CRUD and daily entry tracking
  - Health metrics logging
  - Journal entries with mood tracking
  - Consumption tracking (water, coffee, alcohol)
- Frontend PWA with React and Vite
  - Login/register page
  - Dashboard with quick actions
  - Habits page with completion toggle
  - Health page with metric logging
  - Journal page with mood selector
  - Consumption page with quick-add buttons
- shadcn/ui components with custom purple/teal/amber theme
- SQLite database with Drizzle migrations
- PWA configuration with vite-plugin-pwa
- Project documentation
  - README.md
  - ARCHITECTURE.md
  - DECISIONS.md (Architecture Decision Records)
  - API.md
  - DEVELOPMENT.md
  - ROADMAP.md

### Technical Decisions
- Chose Fastify over Express for performance (see DECISIONS.md)
- Chose SQLite over PostgreSQL for simplicity (see DECISIONS.md)
- Chose Drizzle over Prisma for lightweight ORM (see DECISIONS.md)
- Chose shadcn/ui over MUI/Chakra for customization (see DECISIONS.md)

---

## Version History Template

When releasing versions, use this format:

```markdown
## [X.Y.Z] - YYYY-MM-DD

### Added
- New features

### Changed
- Changes in existing functionality

### Deprecated
- Soon-to-be removed features

### Removed
- Removed features

### Fixed
- Bug fixes

### Security
- Vulnerability fixes
```
