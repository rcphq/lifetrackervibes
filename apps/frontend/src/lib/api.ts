const API_BASE = '/api/v1';

class ApiClient {
  private token: string | null = null;

  setToken(token: string | null) {
    this.token = token;
    if (token) {
      localStorage.setItem('auth_token', token);
    } else {
      localStorage.removeItem('auth_token');
    }
  }

  getToken(): string | null {
    if (!this.token) {
      this.token = localStorage.getItem('auth_token');
    }
    return this.token;
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const token = this.getToken();

    const headers: HeadersInit = {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    };

    if (token) {
      (headers as Record<string, string>)['Authorization'] = `Bearer ${token}`;
    }

    const response = await fetch(`${API_BASE}${endpoint}`, {
      ...options,
      headers,
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ error: 'Unknown error' }));
      throw new Error(error.error || `HTTP error ${response.status}`);
    }

    return response.json();
  }

  // Auth
  async login(username: string, password: string) {
    const result = await this.request<{ token: string; userId: string }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    });
    this.setToken(result.token);
    return result;
  }

  async register(username: string, password: string, confirmPassword: string) {
    const result = await this.request<{ token: string; userId: string }>('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ username, password, confirmPassword }),
    });
    this.setToken(result.token);
    return result;
  }

  async getMe() {
    return this.request<{ id: string; username: string; settings: unknown }>('/auth/me');
  }

  logout() {
    this.setToken(null);
  }

  // Habits
  async getHabits() {
    return this.request<unknown[]>('/habits');
  }

  async createHabit(data: unknown) {
    return this.request('/habits', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateHabit(id: string, data: unknown) {
    return this.request(`/habits/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  }

  async deleteHabit(id: string) {
    return this.request(`/habits/${id}`, { method: 'DELETE' });
  }

  async createHabitEntry(data: { habitId: string; date: string; completed: boolean; notes?: string }) {
    return this.request('/habits/entries', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async getHabitEntries(habitId: string, startDate?: string, endDate?: string) {
    const params = new URLSearchParams();
    if (startDate) params.set('startDate', startDate);
    if (endDate) params.set('endDate', endDate);
    return this.request<unknown[]>(`/habits/${habitId}/entries?${params}`);
  }

  // Health
  async getHealthMetrics(type?: string, startDate?: string, endDate?: string) {
    const params = new URLSearchParams();
    if (type) params.set('type', type);
    if (startDate) params.set('startDate', startDate);
    if (endDate) params.set('endDate', endDate);
    return this.request<unknown[]>(`/health?${params}`);
  }

  async getLatestHealth() {
    return this.request<Record<string, unknown>>('/health/latest');
  }

  async createHealthMetric(data: unknown) {
    return this.request('/health', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  // Journal
  async getJournalEntries(startDate?: string, endDate?: string) {
    const params = new URLSearchParams();
    if (startDate) params.set('startDate', startDate);
    if (endDate) params.set('endDate', endDate);
    return this.request<unknown[]>(`/journal?${params}`);
  }

  async getJournalByDate(date: string) {
    return this.request<unknown | null>(`/journal/date/${date}`);
  }

  async createJournalEntry(data: unknown) {
    return this.request('/journal', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateJournalEntry(id: string, data: unknown) {
    return this.request(`/journal/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  }

  async getMoods(startDate?: string, endDate?: string) {
    const params = new URLSearchParams();
    if (startDate) params.set('startDate', startDate);
    if (endDate) params.set('endDate', endDate);
    return this.request<unknown[]>(`/journal/moods?${params}`);
  }

  // Consumption
  async getTodayConsumption() {
    return this.request<{
      water: number;
      coffee: number;
      alcohol: number;
      entries: unknown[];
      goals: unknown[];
    }>('/consumption/today');
  }

  async getConsumptionByDate(date: string) {
    return this.request<{
      date: string;
      water: number;
      coffee: number;
      alcohol: number;
      entries: unknown[];
      goals: unknown[];
    }>(`/consumption/date/${date}`);
  }

  async getConsumptionHistory(type?: string, startDate?: string, endDate?: string) {
    const params = new URLSearchParams();
    if (type) params.set('type', type);
    if (startDate) params.set('startDate', startDate);
    if (endDate) params.set('endDate', endDate);
    return this.request<unknown[]>(`/consumption?${params}`);
  }

  async addConsumption(data: { type: string; amount: number; subtype?: string; notes?: string; timestamp?: Date }) {
    return this.request('/consumption', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async deleteConsumption(id: string) {
    return this.request(`/consumption/${id}`, { method: 'DELETE' });
  }

  async getConsumptionGoals() {
    return this.request<unknown[]>('/consumption/goals');
  }

  async updateConsumptionGoal(type: string, data: unknown) {
    return this.request(`/consumption/goals/${type}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }
}

export const api = new ApiClient();
