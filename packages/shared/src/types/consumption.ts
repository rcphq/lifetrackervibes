import type { BaseEntity } from './base';

export type ConsumptionType = 'water' | 'coffee' | 'alcohol';

export type AlcoholSubtype = 'beer' | 'wine' | 'spirits' | 'cocktail' | 'other';
export type CoffeeSubtype = 'espresso' | 'drip' | 'cold_brew' | 'latte' | 'other';

export interface ConsumptionEntry extends BaseEntity {
  userId: string;
  type: ConsumptionType;
  amount: number;
  subtype?: string;
  timestamp: Date;
  notes?: string;
}

export interface ConsumptionGoal extends BaseEntity {
  userId: string;
  type: ConsumptionType;
  dailyTarget?: number;
  dailyLimit?: number;
  weeklyLimit?: number;
  isActive: boolean;
}

export interface DailyConsumptionSummary {
  date: string;
  water: number;
  coffee: number;
  alcohol: number;
  waterGoal?: number;
  coffeeLimit?: number;
  alcoholLimit?: number;
}

export const DEFAULT_CONSUMPTION_GOALS: Record<ConsumptionType, { target?: number; limit?: number }> = {
  water: { target: 64 },
  coffee: { limit: 24 },
  alcohol: { limit: 12 },
};

export const CONSUMPTION_COLORS: Record<ConsumptionType, string> = {
  water: '#0ea5e9',
  coffee: '#92400e',
  alcohol: '#7c3aed',
};
