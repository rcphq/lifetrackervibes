import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Plus, Check } from 'lucide-react';
import { getTodayISO, formatDate, getDateRange, cn } from '@/lib/utils';
import { DateNavigator } from '@/components/DateNavigator';
import { TrendChart } from '@/components/charts/TrendChart';
import { useHabits, useHabitEntries, useHabitsCompletionTrend } from '@/hooks/useHabits';

export function Habits() {
  const [selectedDate, setSelectedDate] = useState(getTodayISO());
  const [trendDays, setTrendDays] = useState(30);

  const isToday = selectedDate === getTodayISO();

  // Use offline-first hooks
  const { habits, isLoading: habitsLoading } = useHabits();
  const { entriesMap, isLoading: entriesLoading, toggleHabit } = useHabitEntries(selectedDate);

  // Calculate date range for trend
  const { startDate, endDate } = getDateRange(trendDays);
  const { trendData, isLoading: trendLoading } = useHabitsCompletionTrend(startDate, endDate);

  const isLoading = habitsLoading || entriesLoading;

  const handleToggleHabit = async (habitId: string) => {
    try {
      await toggleHabit(habitId);
    } catch (error) {
      console.error('Failed to toggle habit:', error);
      // TODO: Show toast notification for offline error
    }
  };

  const completedCount = habits.filter((h) => entriesMap.get(h.id)).length;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header with Date Navigation */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Habits</h1>
          <p className="text-muted-foreground">
            {completedCount}/{habits.length} completed {isToday ? 'today' : formatDate(selectedDate, 'short')}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <DateNavigator
            selectedDate={selectedDate}
            onDateChange={setSelectedDate}
          />
          <Button>
            <Plus className="h-4 w-4 mr-2" />
            Add Habit
          </Button>
        </div>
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
        <>
          <div className="space-y-3">
            {habits.map((habit) => {
              const isCompleted = entriesMap.get(habit.id) || false;

              return (
                <Card
                  key={habit.id}
                  className={cn(
                    'transition-all cursor-pointer',
                    isCompleted && 'border-habit-complete bg-habit-complete/5'
                  )}
                  onClick={() => handleToggleHabit(habit.id)}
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
                        handleToggleHabit(habit.id);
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

          {/* Completion Rate Trend Chart */}
          <TrendChart
            title="Completion Rate"
            data={trendData}
            color="hsl(var(--habit-complete))"
            unit="%"
            loading={trendLoading}
            onRangeChange={setTrendDays}
          />
        </>
      )}
    </div>
  );
}
