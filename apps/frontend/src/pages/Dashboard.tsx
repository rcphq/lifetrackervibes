import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Button } from '@/components/ui/button';
import { Droplets, Coffee, Wine, CheckCircle2, TrendingUp, Smile } from 'lucide-react';
import { api } from '@/lib/api';
import { formatDate, getTodayISO } from '@/lib/utils';
import { cn } from '@/lib/utils';

interface TodayData {
  water: number;
  coffee: number;
  alcohol: number;
  habits: { completed: number; total: number };
  mood: number | null;
}

export function Dashboard() {
  const [todayData, setTodayData] = useState<TodayData>({
    water: 0,
    coffee: 0,
    alcohol: 0,
    habits: { completed: 0, total: 0 },
    mood: null,
  });
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadTodayData();
  }, []);

  const loadTodayData = async () => {
    try {
      const [consumption, habits] = await Promise.all([
        api.getTodayConsumption(),
        api.getHabits(),
      ]);

      // Get today's journal for mood
      const journal = await api.getJournalByDate(getTodayISO());

      setTodayData({
        water: consumption.water,
        coffee: consumption.coffee,
        alcohol: consumption.alcohol,
        habits: { completed: 0, total: habits.length },
        mood: (journal as { mood?: number } | null)?.mood || null,
      });
    } catch (error) {
      console.error('Failed to load today data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const quickAddConsumption = async (type: 'water' | 'coffee' | 'alcohol', amount: number) => {
    try {
      await api.addConsumption({ type, amount });
      setTodayData(prev => ({
        ...prev,
        [type]: prev[type] + amount,
      }));
    } catch (error) {
      console.error('Failed to add consumption:', error);
    }
  };

  const waterGoal = 64;
  const waterProgress = Math.min((todayData.water / waterGoal) * 100, 100);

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
              onClick={() => quickAddConsumption('water', 8)}
            >
              <Droplets className="h-6 w-6 text-water" />
              <span className="text-xs">+8 oz Water</span>
            </Button>
            <Button
              variant="outline"
              className="flex flex-col h-auto py-4 gap-2 hover:bg-coffee/10 hover:border-coffee"
              onClick={() => quickAddConsumption('coffee', 8)}
            >
              <Coffee className="h-6 w-6 text-coffee" />
              <span className="text-xs">+8 oz Coffee</span>
            </Button>
            <Button
              variant="outline"
              className="flex flex-col h-auto py-4 gap-2 hover:bg-alcohol/10 hover:border-alcohol"
              onClick={() => quickAddConsumption('alcohol', 12)}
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
            <div className="text-2xl font-bold">{todayData.water} oz</div>
            <Progress value={waterProgress} className="mt-2" indicatorClassName="bg-water" />
            <p className="text-xs text-muted-foreground mt-1">
              {todayData.water >= waterGoal ? 'Goal reached!' : `${waterGoal - todayData.water} oz to goal`}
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
              {todayData.habits.completed}/{todayData.habits.total}
            </div>
            <Progress
              value={todayData.habits.total > 0 ? (todayData.habits.completed / todayData.habits.total) * 100 : 0}
              className="mt-2"
              indicatorClassName="bg-habit-complete"
            />
            <p className="text-xs text-muted-foreground mt-1">
              {todayData.habits.total === 0 ? 'No habits set up' : `${todayData.habits.total - todayData.habits.completed} remaining`}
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
                <span className="font-medium">{todayData.coffee} oz</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm flex items-center gap-2">
                  <Wine className="h-4 w-4 text-alcohol" /> Alcohol
                </span>
                <span className="font-medium">{todayData.alcohol} oz</span>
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
            {todayData.mood ? (
              <div className="flex items-center gap-2">
                <span className="text-3xl">{getMoodEmoji(todayData.mood)}</span>
                <span className="text-lg font-medium">{getMoodLabel(todayData.mood)}</span>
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
