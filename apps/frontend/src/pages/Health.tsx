import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Scale, Moon, Activity, Zap, Plus } from 'lucide-react';
import { getTodayISO, formatDate, getDateRange } from '@/lib/utils';
import { DateNavigator } from '@/components/DateNavigator';
import { TrendChart } from '@/components/charts/TrendChart';
import { useHealth, useHealthMetrics } from '@/hooks/useHealth';

export function Health() {
  const [selectedDate, setSelectedDate] = useState(getTodayISO());
  const [showQuickAdd, setShowQuickAdd] = useState<string | null>(null);
  const [quickAddValue, setQuickAddValue] = useState('');
  const [selectedTrendMetric, setSelectedTrendMetric] = useState('weight');
  const [trendDays, setTrendDays] = useState(30);

  const isToday = selectedDate === getTodayISO();

  // Use offline-first hooks
  const { latestMetrics, isLoading, createMetric } = useHealth();

  // Get trend data for selected metric
  const { startDate, endDate } = getDateRange(trendDays);
  const { trendData, isLoading: trendLoading } = useHealthMetrics(
    selectedTrendMetric,
    startDate,
    endDate
  );

  const handleAddMetric = async (type: string) => {
    if (!quickAddValue) return;

    try {
      await createMetric({
        type,
        value: parseFloat(quickAddValue),
        date: selectedDate,
      });
      setShowQuickAdd(null);
      setQuickAddValue('');
    } catch (error) {
      console.error('Failed to add metric:', error);
      // TODO: Show toast notification for offline error
    }
  };

  const metrics = [
    {
      type: 'weight',
      label: 'Weight',
      icon: Scale,
      unit: 'lbs',
      color: 'text-primary',
    },
    {
      type: 'sleep_hours',
      label: 'Sleep',
      icon: Moon,
      unit: 'hours',
      color: 'text-secondary',
    },
    {
      type: 'exercise_minutes',
      label: 'Exercise',
      icon: Activity,
      unit: 'min',
      color: 'text-accent',
    },
    {
      type: 'energy_level',
      label: 'Energy',
      icon: Zap,
      unit: '/10',
      color: 'text-mood-great',
    },
  ];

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
          <h1 className="text-2xl font-bold">Health</h1>
          <p className="text-muted-foreground">
            {isToday ? 'Track your health metrics' : `Log for ${formatDate(selectedDate, 'long')}`}
          </p>
        </div>
        <DateNavigator
          selectedDate={selectedDate}
          onDateChange={setSelectedDate}
        />
      </div>

      {/* Metrics Grid */}
      <div className="grid gap-4 sm:grid-cols-2">
        {metrics.map(({ type, label, icon: Icon, unit, color }) => {
          const metric = latestMetrics[type];
          const isAdding = showQuickAdd === type;

          return (
            <Card key={type}>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium">{label}</CardTitle>
                <Icon className={`h-4 w-4 ${color}`} />
              </CardHeader>
              <CardContent>
                {isAdding ? (
                  <div className="space-y-2">
                    <div className="flex gap-2">
                      <Input
                        type="number"
                        placeholder={`Enter ${label.toLowerCase()}`}
                        value={quickAddValue}
                        onChange={(e) => setQuickAddValue(e.target.value)}
                        className="h-9"
                        autoFocus
                      />
                      <span className="flex items-center text-sm text-muted-foreground">
                        {unit}
                      </span>
                    </div>
                    <div className="flex gap-2">
                      <Button size="sm" onClick={() => handleAddMetric(type)}>
                        Save
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => {
                          setShowQuickAdd(null);
                          setQuickAddValue('');
                        }}
                      >
                        Cancel
                      </Button>
                    </div>
                  </div>
                ) : (
                  <>
                    {metric ? (
                      <div>
                        <div className="text-2xl font-bold">
                          {metric.value}
                          <span className="text-sm font-normal text-muted-foreground ml-1">
                            {unit}
                          </span>
                        </div>
                        <p className="text-xs text-muted-foreground">
                          Last updated {formatDate(metric.date)}
                        </p>
                      </div>
                    ) : (
                      <p className="text-muted-foreground text-sm">No data yet</p>
                    )}
                    <Button
                      variant="ghost"
                      size="sm"
                      className="mt-2 -ml-2"
                      onClick={() => setShowQuickAdd(type)}
                    >
                      <Plus className="h-4 w-4 mr-1" />
                      Log {label}
                    </Button>
                  </>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Metric Trend Selector */}
      <div className="flex gap-2 flex-wrap">
        {metrics.map(({ type, label }) => (
          <Button
            key={type}
            variant={selectedTrendMetric === type ? 'default' : 'outline'}
            size="sm"
            onClick={() => setSelectedTrendMetric(type)}
          >
            {label}
          </Button>
        ))}
      </div>

      {/* Trend Chart */}
      <TrendChart
        title={`${metrics.find(m => m.type === selectedTrendMetric)?.label || 'Metric'} Trend`}
        data={trendData}
        color="hsl(var(--primary))"
        unit={` ${metrics.find(m => m.type === selectedTrendMetric)?.unit || ''}`}
        loading={trendLoading}
        onRangeChange={setTrendDays}
      />
    </div>
  );
}
