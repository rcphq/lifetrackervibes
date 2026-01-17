import type { BaseEntity } from './base';

export type MoodLevel = 1 | 2 | 3 | 4 | 5;

export interface JournalEntry extends BaseEntity {
  userId: string;
  date: string;
  content?: string;
  mood?: MoodLevel;
  moodNote?: string;
  tags?: string[];
  isPrivate: boolean;
  weatherNote?: string;
  location?: string;
}

export interface MoodSummary {
  date: string;
  mood: MoodLevel;
  note?: string;
}

export const MOOD_LABELS: Record<MoodLevel, string> = {
  1: 'Terrible',
  2: 'Bad',
  3: 'Okay',
  4: 'Good',
  5: 'Great',
};

export const MOOD_EMOJIS: Record<MoodLevel, string> = {
  1: '😢',
  2: '😔',
  3: '😐',
  4: '😊',
  5: '😄',
};
