import type { BaseEntity } from './base';

export type HealthMetricType =
  | 'weight'
  | 'sleep_hours'
  | 'sleep_quality'
  | 'steps'
  | 'exercise_minutes'
  | 'heart_rate'
  | 'blood_pressure'
  | 'energy_level';

export interface HealthMetric extends BaseEntity {
  userId: string;
  type: HealthMetricType;
  value: number;
  secondaryValue?: number;
  unit?: string;
  date: string;
  time?: string;
  notes?: string;
}

export interface HealthSummary {
  date: string;
  weight?: number;
  sleepHours?: number;
  sleepQuality?: number;
  steps?: number;
  exerciseMinutes?: number;
  energyLevel?: number;
}

export interface WeightTrend {
  date: string;
  weight: number;
  trend: number;
}
