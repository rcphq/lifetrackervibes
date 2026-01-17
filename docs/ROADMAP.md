# Roadmap

## Current Status: MVP Foundation

The core infrastructure is in place:
- Monorepo structure with shared types
- Backend API with all CRUD endpoints
- Frontend with basic pages and navigation
- Database schema and migrations
- PWA configuration

## Phase 1: Core Polish (Next)

### High Priority

- [ ] **Habit Streaks Calculation** - Calculate and display current/longest streaks
- [ ] **Habit Calendar Heatmap** - Visual grid showing completion history
- [ ] **Data Validation** - Complete Zod validation on all endpoints
- [ ] **Error Handling** - Proper error boundaries and toast notifications
- [ ] **Loading States** - Skeleton loaders for all data fetching

### Medium Priority

- [ ] **Add Habit Modal** - Form for creating new habits
- [ ] **Edit Habit Modal** - Form for editing existing habits
- [ ] **Delete Confirmation** - Confirmation dialog for destructive actions
- [ ] **Settings Page** - User preferences (theme, units, notifications)

## Phase 2: Offline & PWA

### High Priority

- [ ] **Dexie IndexedDB Setup** - Local database for offline storage
- [ ] **Offline Data Layer** - Abstract API to work with local DB
- [ ] **Sync Queue** - Queue changes when offline
- [ ] **Conflict Resolution** - Handle sync conflicts gracefully
- [ ] **Service Worker Caching** - Cache API responses

### Medium Priority

- [ ] **Offline Indicator** - Show online/offline status
- [ ] **Background Sync** - Sync when connection restored
- [ ] **Push Notifications** - Habit reminders (optional)

## Phase 3: Data Visualization

### High Priority

- [x] **Weight Trend Chart** - Line chart with trend line
- [ ] **Mood Calendar** - Color-coded mood history
- [x] **Consumption Trend Charts** - Daily consumption trends
- [x] **Habit Completion Rate** - Daily completion percentage trends
- [x] **Mood Trend Chart** - Line chart showing mood over time

### Medium Priority

- [ ] **Dashboard Widgets** - Configurable dashboard layout
- [ ] **Weekly Summary** - Email or in-app summary
- [ ] **Export Data** - Export to CSV/JSON

## Phase 4: Advanced Features

### Ideas Backlog

- [ ] **Goal Progress Tracking** - Link habits to goals, track progress
- [ ] **Habit Templates** - Pre-defined habit categories
- [ ] **Custom Metrics** - User-defined health metrics
- [ ] **Journal Tags** - Tag-based filtering and search
- [ ] **Data Import** - Import from other apps
- [ ] **Multiple Users** - Support for family/household
- [ ] **API Rate Limiting** - Protect against abuse
- [ ] **Audit Log** - Track data changes

## Known Limitations

1. **Single User Only** - No multi-user support yet
2. **No Offline Mode** - Requires internet connection
3. **No Data Export** - Cannot export data yet
4. **No Testing** - No automated tests yet

## Technical Debt

- [ ] Add comprehensive error handling
- [ ] Add input sanitization
- [ ] Add request rate limiting
- [ ] Add automated tests (Vitest + Playwright)
- [ ] Add CI/CD pipeline
- [ ] Optimize bundle size
- [ ] Add proper logging

## Contribution Opportunities

Want to help? These are good first issues:

1. **Add loading skeletons** - Replace "Loading..." with skeleton components
2. **Add form validation feedback** - Show validation errors inline
3. **Improve mobile navigation** - Better touch targets and gestures
4. **Add dark mode toggle** - Settings page with theme switcher
5. **Add date picker** - Better date selection for journal

## Ideas for the Future

These are "someday/maybe" ideas - not planned but interesting:

- **AI Insights** - Pattern detection in habits/mood
- **Integrations** - Fitbit, Apple Health, Google Fit
- **Social Features** - Share progress with friends
- **Gamification** - Achievements, badges, rewards
- **Voice Input** - Log via voice commands
- **Widget Support** - Desktop/mobile widgets

---

## How to Propose Features

1. Check if it's already in this roadmap
2. Open an issue with the `feature-request` label
3. Describe the use case and expected behavior
4. If approved, it will be added to the appropriate phase
