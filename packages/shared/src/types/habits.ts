import type { BaseEntity } from './base';

export type HabitFrequency = 'daily' | 'weekly' | 'custom';
export type HabitCategory = 'health' | 'productivity' | 'personal' | 'fitness' | 'mindfulness' | 'other';

export interface Habit extends BaseEntity {
  userId: string;
  name: string;
  description?: string;
  icon?: string;
  color?: string;
  category: HabitCategory;
  frequency: HabitFrequency;
  targetDays?: number[];
  reminderTime?: string;
  isArchived: boolean;
  sortOrder: number;
}

export interface HabitEntry extends BaseEntity {
  habitId: string;
  date: string;
  completed: boolean;
  notes?: string;
}

export interface HabitWithStreak extends Habit {
  currentStreak: number;
  longestStreak: number;
  completionRate: number;
  todayCompleted: boolean;
}

export interface Goal extends BaseEntity {
  userId: string;
  name: string;
  description?: string;
  category?: string;
  targetValue?: number;
  currentValue: number;
  unit?: string;
  startDate?: string;
  targetDate?: string;
  status: 'active' | 'completed' | 'abandoned';
  linkedHabitIds?: string[];
}
