import { sql } from 'drizzle-orm';
import { integer, real, sqliteTable, text } from 'drizzle-orm/sqlite-core';

// Users table
export const users = sqliteTable('users', {
  id: text('id').primaryKey(),
  username: text('username').notNull().unique(),
  passwordHash: text('password_hash').notNull(),
  settings: text('settings', { mode: 'json' }).$type<Record<string, unknown>>(),
  createdAt: integer('created_at', { mode: 'timestamp' }).default(sql`(unixepoch())`),
  updatedAt: integer('updated_at', { mode: 'timestamp' }).default(sql`(unixepoch())`),
});

// Habits table
export const habits = sqliteTable('habits', {
  id: text('id').primaryKey(),
  userId: text('user_id').references(() => users.id).notNull(),
  name: text('name').notNull(),
  description: text('description'),
  icon: text('icon'),
  color: text('color'),
  category: text('category').notNull().default('other'),
  frequency: text('frequency').notNull().default('daily'),
  targetDays: text('target_days', { mode: 'json' }).$type<number[]>(),
  reminderTime: text('reminder_time'),
  isArchived: integer('is_archived', { mode: 'boolean' }).default(false),
  sortOrder: integer('sort_order').default(0),
  createdAt: integer('created_at', { mode: 'timestamp' }).default(sql`(unixepoch())`),
  updatedAt: integer('updated_at', { mode: 'timestamp' }).default(sql`(unixepoch())`),
});

// Habit entries table
export const habitEntries = sqliteTable('habit_entries', {
  id: text('id').primaryKey(),
  habitId: text('habit_id').references(() => habits.id, { onDelete: 'cascade' }).notNull(),
  date: text('date').notNull(),
  completed: integer('completed', { mode: 'boolean' }).default(false),
  notes: text('notes'),
  createdAt: integer('created_at', { mode: 'timestamp' }).default(sql`(unixepoch())`),
});

// Goals table
export const goals = sqliteTable('goals', {
  id: text('id').primaryKey(),
  userId: text('user_id').references(() => users.id).notNull(),
  name: text('name').notNull(),
  description: text('description'),
  category: text('category'),
  targetValue: real('target_value'),
  currentValue: real('current_value').default(0),
  unit: text('unit'),
  startDate: text('start_date'),
  targetDate: text('target_date'),
  status: text('status').notNull().default('active'),
  linkedHabitIds: text('linked_habit_ids', { mode: 'json' }).$type<string[]>(),
  createdAt: integer('created_at', { mode: 'timestamp' }).default(sql`(unixepoch())`),
  updatedAt: integer('updated_at', { mode: 'timestamp' }).default(sql`(unixepoch())`),
});

// Health metrics table
export const healthMetrics = sqliteTable('health_metrics', {
  id: text('id').primaryKey(),
  userId: text('user_id').references(() => users.id).notNull(),
  type: text('type').notNull(),
  value: real('value').notNull(),
  secondaryValue: real('secondary_value'),
  unit: text('unit'),
  date: text('date').notNull(),
  time: text('time'),
  notes: text('notes'),
  createdAt: integer('created_at', { mode: 'timestamp' }).default(sql`(unixepoch())`),
});

// Journal entries table
export const journalEntries = sqliteTable('journal_entries', {
  id: text('id').primaryKey(),
  userId: text('user_id').references(() => users.id).notNull(),
  date: text('date').notNull(),
  content: text('content'),
  mood: integer('mood'),
  moodNote: text('mood_note'),
  tags: text('tags', { mode: 'json' }).$type<string[]>(),
  isPrivate: integer('is_private', { mode: 'boolean' }).default(true),
  weatherNote: text('weather_note'),
  location: text('location'),
  createdAt: integer('created_at', { mode: 'timestamp' }).default(sql`(unixepoch())`),
  updatedAt: integer('updated_at', { mode: 'timestamp' }).default(sql`(unixepoch())`),
});

// Consumption entries table
export const consumptionEntries = sqliteTable('consumption_entries', {
  id: text('id').primaryKey(),
  userId: text('user_id').references(() => users.id).notNull(),
  type: text('type').notNull(),
  amount: real('amount').notNull(),
  subtype: text('subtype'),
  timestamp: integer('timestamp', { mode: 'timestamp' }).notNull(),
  notes: text('notes'),
  createdAt: integer('created_at', { mode: 'timestamp' }).default(sql`(unixepoch())`),
});

// Consumption goals table
export const consumptionGoals = sqliteTable('consumption_goals', {
  id: text('id').primaryKey(),
  userId: text('user_id').references(() => users.id).notNull(),
  type: text('type').notNull(),
  dailyTarget: real('daily_target'),
  dailyLimit: real('daily_limit'),
  weeklyLimit: real('weekly_limit'),
  isActive: integer('is_active', { mode: 'boolean' }).default(true),
  createdAt: integer('created_at', { mode: 'timestamp' }).default(sql`(unixepoch())`),
  updatedAt: integer('updated_at', { mode: 'timestamp' }).default(sql`(unixepoch())`),
});
