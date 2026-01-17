export interface BaseEntity {
  id: string;
  createdAt: Date;
  updatedAt?: Date;
}

export interface SyncableEntity extends BaseEntity {
  syncStatus: 'synced' | 'pending' | 'conflict';
  lastModified: number;
  serverVersion?: number;
}

export interface UserSettings {
  theme: 'light' | 'dark' | 'system';
  timezone: string;
  weekStartsOn: 0 | 1 | 2 | 3 | 4 | 5 | 6;
  units: {
    weight: 'lbs' | 'kg';
    volume: 'oz' | 'ml';
    distance: 'miles' | 'km';
  };
  notifications: {
    enabled: boolean;
    habitReminders: boolean;
    dailyReview: boolean;
    reminderTime: string;
  };
}

export interface User extends BaseEntity {
  username: string;
  settings: UserSettings;
}
