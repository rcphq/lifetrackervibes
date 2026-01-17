import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Progress } from '@/components/ui/progress';
import { Droplets, Coffee, Wine, Plus, Trash2 } from 'lucide-react';
import { api } from '@/lib/api';
import { cn } from '@/lib/utils';

interface ConsumptionEntry {
  id: string;
  type: 'water' | 'coffee' | 'alcohol';
  amount: number;
  subtype?: string;
  timestamp: string;
}

interface ConsumptionGoal {
  type: string;
  dailyTarget?: number;
  dailyLimit?: number;
}

interface TodayConsumption {
  water: number;
  coffee: number;
  alcohol: number;
  entries: ConsumptionEntry[];
  goals: ConsumptionGoal[];
}

const TYPES = [
  { type: 'water' as const, label: 'Water', icon: Droplets, color: 'water', defaultGoal: 64 },
  { type: 'coffee' as const, label: 'Coffee', icon: Coffee, color: 'coffee', defaultLimit: 24 },
  { type: 'alcohol' as const, label: 'Alcohol', icon: Wine, color: 'alcohol', defaultLimit: 12 },
];

const QUICK_AMOUNTS = {
  water: [8, 12, 16, 20],
  coffee: [6, 8, 12, 16],
  alcohol: [5, 12, 16],
};

export function Consumption() {
  const [data, setData] = useState<TodayConsumption | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [activeType, setActiveType] = useState<'water' | 'coffee' | 'alcohol'>('water');
  const [customAmount, setCustomAmount] = useState('');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const today = await api.getTodayConsumption();
      setData(today);
    } catch (error) {
      console.error('Failed to load consumption:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const addConsumption = async (type: 'water' | 'coffee' | 'alcohol', amount: number) => {
    try {
      await api.addConsumption({ type, amount });
      await loadData();
      setCustomAmount('');
    } catch (error) {
      console.error('Failed to add consumption:', error);
    }
  };

  const deleteEntry = async (id: string) => {
    try {
      await api.deleteConsumption(id);
      await loadData();
    } catch (error) {
      console.error('Failed to delete entry:', error);
    }
  };

  if (isLoading || !data) {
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

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold">Consumption</h1>
        <p className="text-muted-foreground">Track your daily intake</p>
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
                onClick={() => addConsumption(activeType, amount)}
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
                  addConsumption(activeType, parseFloat(customAmount));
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
          <CardTitle className="text-base">Today's Entries</CardTitle>
        </CardHeader>
        <CardContent>
          {data.entries.filter(e => e.type === activeType).length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-4">
              No entries yet
            </p>
          ) : (
            <div className="space-y-2">
              {data.entries
                .filter(e => e.type === activeType)
                .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
                .map((entry) => (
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
                        {new Date(entry.timestamp).toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-muted-foreground hover:text-destructive"
                        onClick={() => deleteEntry(entry.id)}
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
    </div>
  );
}
