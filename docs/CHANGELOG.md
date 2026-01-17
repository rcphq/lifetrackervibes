# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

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
