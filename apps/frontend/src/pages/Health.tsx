import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Scale, Moon, Activity, Zap, Plus } from 'lucide-react';
import { api } from '@/lib/api';
import { getTodayISO, formatDate } from '@/lib/utils';

interface HealthMetric {
  id: string;
  type: string;
  value: number;
  date: string;
  notes?: string;
}

export function Health() {
  const [latestMetrics, setLatestMetrics] = useState<Record<string, HealthMetric>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [showQuickAdd, setShowQuickAdd] = useState<string | null>(null);
  const [quickAddValue, setQuickAddValue] = useState('');

  useEffect(() => {
    loadMetrics();
  }, []);

  const loadMetrics = async () => {
    try {
      const latest = await api.getLatestHealth();
      setLatestMetrics(latest as Record<string, HealthMetric>);
    } catch (error) {
      console.error('Failed to load metrics:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const addMetric = async (type: string) => {
    if (!quickAddValue) return;

    try {
      await api.createHealthMetric({
        type,
        value: parseFloat(quickAddValue),
        date: getTodayISO(),
      });
      await loadMetrics();
      setShowQuickAdd(null);
      setQuickAddValue('');
    } catch (error) {
      console.error('Failed to add metric:', error);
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
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold">Health</h1>
        <p className="text-muted-foreground">Track your health metrics</p>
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
                      <Button size="sm" onClick={() => addMetric(type)}>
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
    </div>
  );
}
