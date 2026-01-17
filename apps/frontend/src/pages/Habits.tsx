import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Plus, Check } from 'lucide-react';
import { api } from '@/lib/api';
import { getTodayISO } from '@/lib/utils';
import { cn } from '@/lib/utils';

interface Habit {
  id: string;
  name: string;
  description?: string;
  icon?: string;
  color?: string;
  category: string;
}

interface HabitEntry {
  habitId: string;
  date: string;
  completed: boolean;
}

export function Habits() {
  const [habits, setHabits] = useState<Habit[]>([]);
  const [entries, setEntries] = useState<Map<string, boolean>>(new Map());
  const [isLoading, setIsLoading] = useState(true);

  const today = getTodayISO();

  useEffect(() => {
    loadHabits();
  }, []);

  const loadHabits = async () => {
    try {
      const habitsData = await api.getHabits() as Habit[];
      setHabits(habitsData);

      // Load today's entries for each habit
      const entriesMap = new Map<string, boolean>();
      for (const habit of habitsData) {
        const habitEntries = await api.getHabitEntries(habit.id, today, today) as HabitEntry[];
        const todayEntry = habitEntries.find(e => e.date === today);
        if (todayEntry) {
          entriesMap.set(habit.id, todayEntry.completed);
        }
      }
      setEntries(entriesMap);
    } catch (error) {
      console.error('Failed to load habits:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const toggleHabit = async (habitId: string) => {
    const currentStatus = entries.get(habitId) || false;
    const newStatus = !currentStatus;

    // Optimistic update
    setEntries(prev => new Map(prev).set(habitId, newStatus));

    try {
      await api.createHabitEntry({
        habitId,
        date: today,
        completed: newStatus,
      });
    } catch (error) {
      // Revert on error
      setEntries(prev => new Map(prev).set(habitId, currentStatus));
      console.error('Failed to toggle habit:', error);
    }
  };

  const completedCount = Array.from(entries.values()).filter(Boolean).length;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Habits</h1>
          <p className="text-muted-foreground">
            {completedCount}/{habits.length} completed today
          </p>
        </div>
        <Button>
          <Plus className="h-4 w-4 mr-2" />
          Add Habit
        </Button>
      </div>

      {/* Habits List */}
      {habits.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <div className="rounded-full bg-muted p-4 mb-4">
              <Check className="h-8 w-8 text-muted-foreground" />
            </div>
            <h3 className="font-semibold mb-1">No habits yet</h3>
            <p className="text-sm text-muted-foreground mb-4">
              Start building good habits by adding your first one
            </p>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Add Your First Habit
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {habits.map((habit) => {
            const isCompleted = entries.get(habit.id) || false;

            return (
              <Card
                key={habit.id}
                className={cn(
                  'transition-all cursor-pointer',
                  isCompleted && 'border-habit-complete bg-habit-complete/5'
                )}
                onClick={() => toggleHabit(habit.id)}
              >
                <CardContent className="flex items-center gap-4 p-4">
                  <button
                    className={cn(
                      'h-8 w-8 rounded-full border-2 flex items-center justify-center transition-all',
                      isCompleted
                        ? 'bg-habit-complete border-habit-complete text-white'
                        : 'border-muted-foreground/30 hover:border-primary'
                    )}
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleHabit(habit.id);
                    }}
                  >
                    {isCompleted && <Check className="h-4 w-4" />}
                  </button>

                  <div className="flex-1 min-w-0">
                    <h3 className={cn(
                      'font-medium',
                      isCompleted && 'line-through text-muted-foreground'
                    )}>
                      {habit.name}
                    </h3>
                    {habit.description && (
                      <p className="text-sm text-muted-foreground truncate">
                        {habit.description}
                      </p>
                    )}
                  </div>

                  <span className="text-xs px-2 py-1 rounded-full bg-muted text-muted-foreground">
                    {habit.category}
                  </span>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
