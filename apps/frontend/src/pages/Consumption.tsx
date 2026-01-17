import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Progress } from '@/components/ui/progress';
import { Droplets, Coffee, Wine, Plus, Trash2 } from 'lucide-react';
import { cn, getTodayISO, getDateRange } from '@/lib/utils';
import { DateNavigator } from '@/components/DateNavigator';
import { TrendChart } from '@/components/charts/TrendChart';
import { useConsumption, useConsumptionTrend } from '@/hooks/useConsumption';

const TYPES = [
  { type: 'coffee' as const, label: 'Coffee', icon: Coffee, color: 'coffee', defaultLimit: 24 },
  { type: 'water' as const, label: 'Water', icon: Droplets, color: 'water', defaultGoal: 64 },
  { type: 'alcohol' as const, label: 'Alcohol', icon: Wine, color: 'alcohol', defaultLimit: 12 },
];

const QUICK_AMOUNTS = {
  water: [8, 12, 16, 20],
  coffee: [6, 8, 12, 16],
  alcohol: [5, 12, 16],
};

export function Consumption() {
  const [selectedDate, setSelectedDate] = useState(getTodayISO());
  const [activeType, setActiveType] = useState<'water' | 'coffee' | 'alcohol'>('coffee');
  const [customAmount, setCustomAmount] = useState('');
  const [trendDays, setTrendDays] = useState(7);

  const isToday = selectedDate === getTodayISO();

  // Use offline-first hooks
  const data = useConsumption(selectedDate);
  const { trendData, isLoading: trendLoading } = useConsumptionTrend(
    activeType,
    ...Object.values(getDateRange(trendDays))
  );

  const handleAddConsumption = async (type: 'water' | 'coffee' | 'alcohol', amount: number) => {
    try {
      const timestamp = isToday ? undefined : new Date(`${selectedDate}T12:00:00`);
      await data.addEntry({ type, amount, timestamp });
      setCustomAmount('');
    } catch (error) {
      console.error('Failed to add consumption:', error);
      // TODO: Show toast notification for offline error
    }
  };

  const handleDeleteEntry = async (id: string) => {
    try {
      await data.deleteEntry(id);
    } catch (error) {
      console.error('Failed to delete entry:', error);
      // TODO: Show toast notification for offline error
    }
  };

  if (data.isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
      </div>
    );
  }

  const activeTypeConfig = TYPES.find(t => t.type === activeType)!;
  const goal = data.goals.find(g => g.type === activeType);
  const target = activeType === 'water'
    ? (goal?.dailyTarget || activeTypeConfig.defaultGoal)
    : (goal?.dailyLimit || activeTypeConfig.defaultLimit);
  const current = data[activeType];
  const progress = Math.min((current / (target || 1)) * 100, 100);
  const isOverLimit = activeType !== 'water' && current > (target || 0);

  // Filter entries for active type and format timestamp for display
  const typeEntries = data.entries
    .filter(e => e.type === activeType)
    .map(e => ({
      ...e,
      timestampDate: new Date(e.timestamp),
    }));

  return (
    <div className="space-y-6">
      {/* Header with Date Navigation */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Consumption</h1>
          <p className="text-muted-foreground">Track your daily intake</p>
        </div>
        <DateNavigator
          selectedDate={selectedDate}
          onDateChange={setSelectedDate}
        />
      </div>

      {/* Type Selector */}
      <div className="flex gap-2">
        {TYPES.map(({ type, label, icon: Icon, color }) => (
          <Button
            key={type}
            variant={activeType === type ? 'default' : 'outline'}
            className={cn(
              'flex-1',
              activeType === type && `bg-${color} hover:bg-${color}/90`
            )}
            onClick={() => setActiveType(type)}
          >
            <Icon className="h-4 w-4 mr-2" />
            {label}
          </Button>
        ))}
      </div>

      {/* Progress Card */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="flex items-center justify-between">
            <span className="text-base">Today's {activeTypeConfig.label}</span>
            <activeTypeConfig.icon className={`h-5 w-5 text-${activeTypeConfig.color}`} />
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-3xl font-bold mb-2">
            {current} oz
            <span className="text-sm font-normal text-muted-foreground ml-2">
              / {target} oz {activeType === 'water' ? 'goal' : 'limit'}
            </span>
          </div>
          <Progress
            value={progress}
            className="h-3"
            indicatorClassName={cn(
              `bg-${activeTypeConfig.color}`,
              isOverLimit && 'bg-destructive'
            )}
          />
          {isOverLimit && (
            <p className="text-sm text-destructive mt-2">
              You've exceeded your daily limit!
            </p>
          )}
        </CardContent>
      </Card>

      {/* Quick Add */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Quick Add</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-4 gap-2">
            {QUICK_AMOUNTS[activeType].map((amount) => (
              <Button
                key={amount}
                variant="outline"
                onClick={() => handleAddConsumption(activeType, amount)}
              >
                {amount} oz
              </Button>
            ))}
          </div>
          <div className="flex gap-2">
            <Input
              type="number"
              placeholder="Custom amount"
              value={customAmount}
              onChange={(e) => setCustomAmount(e.target.value)}
            />
            <Button
              onClick={() => {
                if (customAmount) {
                  handleAddConsumption(activeType, parseFloat(customAmount));
                }
              }}
              disabled={!customAmount}
            >
              <Plus className="h-4 w-4" />
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Today's Entries */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">{isToday ? "Today's" : 'Day'} Entries</CardTitle>
        </CardHeader>
        <CardContent>
          {typeEntries.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-4">
              No entries yet
            </p>
          ) : (
            <div className="space-y-2">
              {typeEntries.map((entry) => (
                <div
                  key={entry.id}
                  className="flex items-center justify-between p-2 rounded-lg bg-muted/50"
                >
                  <div>
                    <span className="font-medium">{entry.amount} oz</span>
                    {entry.subtype && (
                      <span className="text-sm text-muted-foreground ml-2">
                        ({entry.subtype})
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-muted-foreground">
                      {entry.timestampDate.toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-muted-foreground hover:text-destructive"
                      onClick={() => handleDeleteEntry(entry.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Trend Chart */}
      <TrendChart
        title={`${activeTypeConfig.label} Trend`}
        data={trendData}
        color={`hsl(var(--${activeTypeConfig.color}))`}
        unit=" oz"
        loading={trendLoading}
        onRangeChange={setTrendDays}
      />
    </div>
  );
}
