import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Button } from '@/components/ui/button';
import { Droplets, Coffee, Wine, CheckCircle2, TrendingUp, Smile } from 'lucide-react';
import { formatDate, getTodayISO } from '@/lib/utils';
import { useTodayConsumption } from '@/hooks/useConsumption';
import { useHabits, useHabitEntries } from '@/hooks/useHabits';
import { useJournalEntry } from '@/hooks/useJournal';

export function Dashboard() {
  const today = getTodayISO();

  // Use offline-first hooks
  const consumption = useTodayConsumption();
  const { habits, isLoading: habitsLoading } = useHabits();
  const { entriesMap, isLoading: entriesLoading } = useHabitEntries(today);
  const { entry: journalEntry, isLoading: journalLoading } = useJournalEntry(today);

  const isLoading = consumption.isLoading || habitsLoading || entriesLoading || journalLoading;

  // Calculate habits completed
  const habitsCompleted = habits.filter((h) => entriesMap.get(h.id)).length;

  const handleQuickAddConsumption = async (type: 'water' | 'coffee' | 'alcohol', amount: number) => {
    try {
      await consumption.addEntry({ type, amount });
    } catch (error) {
      console.error('Failed to add consumption:', error);
      // TODO: Show toast notification for offline error
    }
  };

  const waterGoal = 64;
  const waterProgress = Math.min((consumption.water / waterGoal) * 100, 100);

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
      <div>
        <h1 className="text-2xl font-bold">Good {getGreeting()}</h1>
        <p className="text-muted-foreground">{formatDate(new Date(), 'long')}</p>
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Quick Add</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-3 gap-3">
            <Button
              variant="outline"
              className="flex flex-col h-auto py-4 gap-2 hover:bg-water/10 hover:border-water"
              onClick={() => handleQuickAddConsumption('water', 8)}
            >
              <Droplets className="h-6 w-6 text-water" />
              <span className="text-xs">+8 oz Water</span>
            </Button>
            <Button
              variant="outline"
              className="flex flex-col h-auto py-4 gap-2 hover:bg-coffee/10 hover:border-coffee"
              onClick={() => handleQuickAddConsumption('coffee', 8)}
            >
              <Coffee className="h-6 w-6 text-coffee" />
              <span className="text-xs">+8 oz Coffee</span>
            </Button>
            <Button
              variant="outline"
              className="flex flex-col h-auto py-4 gap-2 hover:bg-alcohol/10 hover:border-alcohol"
              onClick={() => handleQuickAddConsumption('alcohol', 12)}
            >
              <Wine className="h-6 w-6 text-alcohol" />
              <span className="text-xs">+12 oz</span>
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Stats Grid */}
      <div className="grid gap-4 sm:grid-cols-2">
        {/* Water Progress */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Water</CardTitle>
            <Droplets className="h-4 w-4 text-water" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{consumption.water} oz</div>
            <Progress value={waterProgress} className="mt-2" indicatorClassName="bg-water" />
            <p className="text-xs text-muted-foreground mt-1">
              {consumption.water >= waterGoal ? 'Goal reached!' : `${waterGoal - consumption.water} oz to goal`}
            </p>
          </CardContent>
        </Card>

        {/* Habits Progress */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Habits</CardTitle>
            <CheckCircle2 className="h-4 w-4 text-habit-complete" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {habitsCompleted}/{habits.length}
            </div>
            <Progress
              value={habits.length > 0 ? (habitsCompleted / habits.length) * 100 : 0}
              className="mt-2"
              indicatorClassName="bg-habit-complete"
            />
            <p className="text-xs text-muted-foreground mt-1">
              {habits.length === 0 ? 'No habits set up' : `${habits.length - habitsCompleted} remaining`}
            </p>
          </CardContent>
        </Card>

        {/* Consumption Summary */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Today's Drinks</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm flex items-center gap-2">
                  <Coffee className="h-4 w-4 text-coffee" /> Coffee
                </span>
                <span className="font-medium">{consumption.coffee} oz</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm flex items-center gap-2">
                  <Wine className="h-4 w-4 text-alcohol" /> Alcohol
                </span>
                <span className="font-medium">{consumption.alcohol} oz</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Mood */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Mood</CardTitle>
            <Smile className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {journalEntry?.mood ? (
              <div className="flex items-center gap-2">
                <span className="text-3xl">{getMoodEmoji(journalEntry.mood)}</span>
                <span className="text-lg font-medium">{getMoodLabel(journalEntry.mood)}</span>
              </div>
            ) : (
              <div className="text-muted-foreground">
                <p className="text-sm">Not logged yet</p>
                <Button variant="link" className="p-0 h-auto text-sm">
                  Log your mood
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'morning';
  if (hour < 17) return 'afternoon';
  return 'evening';
}

function getMoodEmoji(mood: number) {
  const emojis: Record<number, string> = { 1: '😢', 2: '😔', 3: '😐', 4: '😊', 5: '😄' };
  return emojis[mood] || '😐';
}

function getMoodLabel(mood: number) {
  const labels: Record<number, string> = { 1: 'Terrible', 2: 'Bad', 3: 'Okay', 4: 'Good', 5: 'Great' };
  return labels[mood] || 'Okay';
}
