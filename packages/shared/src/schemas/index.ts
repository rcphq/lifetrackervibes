import { z } from 'zod';

// Base schemas
export const idSchema = z.string().uuid();
export const dateStringSchema = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
export const timeStringSchema = z.string().regex(/^\d{2}:\d{2}$/);

// User schemas
export const userSettingsSchema = z.object({
  theme: z.enum(['light', 'dark', 'system']),
  timezone: z.string(),
  weekStartsOn: z.union([z.literal(0), z.literal(1), z.literal(2), z.literal(3), z.literal(4), z.literal(5), z.literal(6)]),
  units: z.object({
    weight: z.enum(['lbs', 'kg']),
    volume: z.enum(['oz', 'ml']),
    distance: z.enum(['miles', 'km']),
  }),
  notifications: z.object({
    enabled: z.boolean(),
    habitReminders: z.boolean(),
    dailyReview: z.boolean(),
    reminderTime: timeStringSchema,
  }),
});

// Habit schemas
export const habitCategorySchema = z.enum(['health', 'productivity', 'personal', 'fitness', 'mindfulness', 'other']);
export const habitFrequencySchema = z.enum(['daily', 'weekly', 'custom']);

export const createHabitSchema = z.object({
  name: z.string().min(1).max(100),
  description: z.string().max(500).optional(),
  icon: z.string().max(50).optional(),
  color: z.string().regex(/^#[0-9A-Fa-f]{6}$/).optional(),
  category: habitCategorySchema,
  frequency: habitFrequencySchema,
  targetDays: z.array(z.number().min(0).max(6)).optional(),
  reminderTime: timeStringSchema.optional(),
});

export const updateHabitSchema = createHabitSchema.partial();

export const habitEntrySchema = z.object({
  habitId: idSchema,
  date: dateStringSchema,
  completed: z.boolean(),
  notes: z.string().max(500).optional(),
});

// Goal schemas
export const createGoalSchema = z.object({
  name: z.string().min(1).max(100),
  description: z.string().max(500).optional(),
  category: z.string().max(50).optional(),
  targetValue: z.number().positive().optional(),
  unit: z.string().max(20).optional(),
  startDate: dateStringSchema.optional(),
  targetDate: dateStringSchema.optional(),
  linkedHabitIds: z.array(idSchema).optional(),
});

export const updateGoalSchema = createGoalSchema.partial().extend({
  currentValue: z.number().min(0).optional(),
  status: z.enum(['active', 'completed', 'abandoned']).optional(),
});

// Health schemas
export const healthMetricTypeSchema = z.enum([
  'weight',
  'sleep_hours',
  'sleep_quality',
  'steps',
  'exercise_minutes',
  'heart_rate',
  'blood_pressure',
  'energy_level',
]);

export const createHealthMetricSchema = z.object({
  type: healthMetricTypeSchema,
  value: z.number(),
  secondaryValue: z.number().optional(),
  unit: z.string().max(20).optional(),
  date: dateStringSchema,
  time: timeStringSchema.optional(),
  notes: z.string().max(500).optional(),
});

// Journal schemas
export const moodLevelSchema = z.union([z.literal(1), z.literal(2), z.literal(3), z.literal(4), z.literal(5)]);

export const createJournalEntrySchema = z.object({
  date: dateStringSchema,
  content: z.string().max(10000).optional(),
  mood: moodLevelSchema.optional(),
  moodNote: z.string().max(500).optional(),
  tags: z.array(z.string().max(50)).max(20).optional(),
  weatherNote: z.string().max(100).optional(),
  location: z.string().max(200).optional(),
});

export const updateJournalEntrySchema = createJournalEntrySchema.partial();

// Consumption schemas
export const consumptionTypeSchema = z.enum(['water', 'coffee', 'alcohol']);

export const createConsumptionEntrySchema = z.object({
  type: consumptionTypeSchema,
  amount: z.number().positive().max(1000),
  subtype: z.string().max(50).optional(),
  timestamp: z.coerce.date().optional(),
  notes: z.string().max(500).optional(),
});

export const consumptionGoalSchema = z.object({
  type: consumptionTypeSchema,
  dailyTarget: z.number().positive().optional(),
  dailyLimit: z.number().positive().optional(),
  weeklyLimit: z.number().positive().optional(),
  isActive: z.boolean(),
});

// Auth schemas
export const loginSchema = z.object({
  username: z.string().min(3).max(50),
  password: z.string().min(8).max(100),
});

export const registerSchema = loginSchema.extend({
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ['confirmPassword'],
});
