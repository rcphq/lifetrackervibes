# Architecture Decision Records (ADR)

This document captures the key architectural decisions made for Life Tracker, including context, alternatives considered, and trade-offs. This is particularly useful for LLMs and future maintainers to understand WHY choices were made.

---

## 2025-01 Fastify over Express

**Status:** Accepted

**Context:** Need a Node.js HTTP framework for the backend API. The app runs on a mini PC with limited resources (memory, CPU), so performance and low overhead are priorities.

**Decision:** Use Fastify as the HTTP framework.

**Alternatives Considered:**
- **Express** - Most popular, huge ecosystem, but slower and higher memory usage
- **Koa** - Lighter than Express, but smaller ecosystem
- **Hono** - Very fast, but newer with less mature ecosystem
- **Elysia/Bun** - Requires Bun runtime, not Node.js

**Consequences:**
- ✅ 2-3x faster than Express in benchmarks
- ✅ Lower memory footprint
- ✅ Built-in validation and serialization
- ✅ Good TypeScript support
- ⚠️ Smaller ecosystem than Express
- ⚠️ Some middleware needs to be adapted

---

## 2025-01 SQLite over PostgreSQL

**Status:** Accepted

**Context:** Need a database for storing user data. Single-user application running on a home mini PC. Simplicity and zero-config are priorities.

**Decision:** Use SQLite with better-sqlite3.

**Alternatives Considered:**
- **PostgreSQL** - Powerful, scalable, but requires separate server process
- **MySQL/MariaDB** - Similar to Postgres, overkill for single user
- **MongoDB** - Document store, but adds complexity
- **JSON files** - Too simple, no querying, no transactions

**Consequences:**
- ✅ Zero configuration - single file database
- ✅ No separate server process
- ✅ ACID compliant with WAL mode
- ✅ Fast for read-heavy workloads
- ✅ Easy backups (copy one file)
- ⚠️ Single writer at a time (fine for single user)
- ⚠️ Not suitable if we need multi-user scaling

---

## 2025-01 Drizzle ORM over Prisma

**Status:** Accepted

**Context:** Need an ORM/query builder for database access. Type safety is important. Need good SQLite support.

**Decision:** Use Drizzle ORM.

**Alternatives Considered:**
- **Prisma** - Popular, great DX, but heavy runtime (~7MB), SQLite support has quirks
- **Kysely** - Type-safe query builder, but less ORM-like
- **TypeORM** - Full ORM, but heavier and less type-safe
- **Raw SQL** - Maximum control, but no type safety

**Consequences:**
- ✅ Tiny runtime (~7KB vs Prisma's 7MB)
- ✅ SQL-like syntax (easy to understand)
- ✅ Excellent TypeScript inference
- ✅ Native SQLite support
- ✅ Migration generation
- ⚠️ Newer project, smaller community
- ⚠️ Less "magic" than Prisma

---

## 2025-01 shadcn/ui over Component Libraries

**Status:** Accepted

**Context:** Need UI components for the frontend. Want a modern, polished look that doesn't feel like a generic "AI-generated app." Need full customization control.

**Decision:** Use shadcn/ui (copy-paste components built on Radix UI).

**Alternatives Considered:**
- **Material UI (MUI)** - Full library, but heavy and looks "Material"
- **Chakra UI** - Nice DX, but still a library with opinions
- **Ant Design** - Enterprise-focused, heavy
- **Headless UI** - Unstyled, but less comprehensive than Radix
- **Custom from scratch** - Too time-consuming

**Consequences:**
- ✅ NOT a library - components copied into project
- ✅ Full source code ownership and customization
- ✅ Built on accessible Radix primitives
- ✅ Tailwind CSS native
- ✅ Easy to maintain custom design system
- ⚠️ Manual updates (no package updates)
- ⚠️ More initial setup than installing a library

---

## 2025-01 pnpm Workspaces over Turborepo

**Status:** Accepted

**Context:** Need a monorepo structure to share code between frontend and backend. The project is small (3 packages) and doesn't need complex build orchestration.

**Decision:** Use pnpm workspaces without Turborepo.

**Alternatives Considered:**
- **Turborepo** - Great for large monorepos, but adds complexity
- **Nx** - Very powerful, but overkill for small project
- **Lerna** - Older, mostly for publishing packages
- **npm/yarn workspaces** - Slower than pnpm

**Consequences:**
- ✅ Simple setup - just pnpm-workspace.yaml
- ✅ Fast installs and disk-efficient
- ✅ No extra tooling to learn
- ⚠️ No build caching (not needed at this scale)
- ⚠️ Would need to add Turborepo if project grows significantly

---

## 2025-01 Zustand over Redux

**Status:** Accepted

**Context:** Need client-side state management for React. The app has simple state needs - auth, settings, maybe some UI state.

**Decision:** Use Zustand.

**Alternatives Considered:**
- **Redux Toolkit** - Industry standard, but verbose for simple needs
- **Jotai** - Atomic approach, good but different mental model
- **Recoil** - Facebook's solution, but uncertain future
- **React Context** - Built-in, but prop drilling and re-render issues
- **TanStack Query** - Great for server state, but need local state too

**Consequences:**
- ✅ Tiny bundle (~1KB)
- ✅ Simple API - just hooks
- ✅ Built-in persistence middleware
- ✅ No boilerplate
- ⚠️ Less structure than Redux (could be messy at scale)
- ⚠️ No devtools as powerful as Redux

---

## 2025-01 Biome over ESLint + Prettier

**Status:** Accepted

**Context:** Need linting and formatting for code quality. Developer experience matters - fast feedback loop.

**Decision:** Use Biome for both linting and formatting.

**Alternatives Considered:**
- **ESLint + Prettier** - Standard combo, but two tools, slower
- **ESLint flat config** - Modern ESLint, but still needs Prettier
- **dprint** - Fast formatter, but less linting

**Consequences:**
- ✅ Single tool for lint + format
- ✅ 10-100x faster than ESLint
- ✅ Sensible defaults
- ⚠️ Fewer rules than ESLint ecosystem
- ⚠️ Less plugin ecosystem

---

## 2025-01 JWT Self-Hosted Auth over Auth Services

**Status:** Accepted

**Context:** Need authentication for the API. Single user app running locally. Want zero external dependencies and free forever.

**Decision:** Self-hosted JWT authentication using jose library.

**Alternatives Considered:**
- **Auth0** - Easy but paid at scale, external dependency
- **Clerk** - Modern DX but paid, external dependency
- **Supabase Auth** - Good but external dependency
- **Passport.js** - Flexible but complex setup

**Consequences:**
- ✅ Zero external dependencies
- ✅ Free forever
- ✅ Full control
- ✅ Works offline
- ⚠️ No OAuth/social login (not needed for single user)
- ⚠️ Manual implementation of security best practices

---

## 2025-01 Flexoki Color Scheme

**Status:** Accepted

**Context:** Need a color scheme that is easy on the eyes for daily use, works well in both light and dark modes, and provides sufficient contrast for accessibility. The previous purple/teal/amber palette was functional but lacked warmth.

**Decision:** Use the Flexoki color scheme, an inky color scheme for prose and code designed by Steph Ango.

**Alternatives Considered:**
- **Original palette** - Purple/teal/amber, functional but felt cold
- **Catppuccin** - Popular pastel theme, but too muted for a productivity app
- **Nord** - Blue-heavy, too cold for daily journaling
- **Solarized** - Classic but dated look
- **Dracula** - Too dark and purple-heavy

**Consequences:**
- ✅ Warm paper-like background (#FFFCF0) reduces eye strain
- ✅ High contrast ratios for accessibility
- ✅ Cohesive light/dark mode experience
- ✅ Semantic colors that work well for mood tracking
- ✅ Professional appearance without feeling clinical
- ⚠️ Different from typical "modern" dark themes
- ⚠️ Some users may prefer cooler tones

**References:**
- https://stephango.com/flexoki

---

## Template for Future Decisions

```markdown
## YYYY-MM Decision Title

**Status:** Proposed | Accepted | Deprecated | Superseded by [ADR-XXX]

**Context:** What is the issue or problem we're facing?

**Decision:** What is the change we're proposing or have made?

**Alternatives Considered:**
- **Option A** - Pros and cons
- **Option B** - Pros and cons

**Consequences:**
- ✅ Positive outcome
- ⚠️ Trade-off or risk
```
