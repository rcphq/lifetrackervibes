import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { BookOpen, ChevronLeft, ChevronRight } from 'lucide-react';
import { formatDate, getTodayISO, getDateRange, cn } from '@/lib/utils';
import { TrendChart } from '@/components/charts/TrendChart';
import { useJournalEntry, useMoodTrend } from '@/hooks/useJournal';

const MOOD_OPTIONS = [
  { value: 1, emoji: '😢', label: 'Terrible' },
  { value: 2, emoji: '😔', label: 'Bad' },
  { value: 3, emoji: '😐', label: 'Okay' },
  { value: 4, emoji: '😊', label: 'Good' },
  { value: 5, emoji: '😄', label: 'Great' },
];

export function Journal() {
  const [selectedDate, setSelectedDate] = useState(getTodayISO());
  const [content, setContent] = useState('');
  const [mood, setMood] = useState<number | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [trendDays, setTrendDays] = useState(30);

  // Use offline-first hooks
  const { entry, isLoading, saveEntry } = useJournalEntry(selectedDate);

  // Get date range for mood trend
  const { startDate, endDate } = getDateRange(trendDays);
  const { trendData: moodTrendData, isLoading: trendLoading } = useMoodTrend(startDate, endDate);

  // Sync local state with entry from database
  useEffect(() => {
    if (entry !== undefined) {
      setContent(entry?.content || '');
      setMood(entry?.mood || null);
    }
  }, [entry]);

  const handleSave = async () => {
    if (!content && !mood) return;

    setIsSaving(true);
    try {
      await saveEntry({ content, mood: mood ?? undefined });
    } catch (error) {
      console.error('Failed to save entry:', error);
      // TODO: Show toast notification for offline error
    } finally {
      setIsSaving(false);
    }
  };

  const changeDate = (days: number) => {
    const date = new Date(selectedDate);
    date.setDate(date.getDate() + days);
    setSelectedDate(date.toISOString().split('T')[0]);
  };

  const isToday = selectedDate === getTodayISO();

  return (
    <div className="space-y-6">
      {/* Header with Date Navigation */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Journal</h1>
          <p className="text-muted-foreground">
            {isToday ? 'Today' : formatDate(selectedDate, 'long')}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="icon" onClick={() => changeDate(-1)}>
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setSelectedDate(getTodayISO())}
            disabled={isToday}
          >
            Today
          </Button>
          <Button
            variant="outline"
            size="icon"
            onClick={() => changeDate(1)}
            disabled={isToday}
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
        </div>
      ) : (
        <>
          {/* Mood Selector */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">How are you feeling?</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex justify-between gap-2">
                {MOOD_OPTIONS.map((option) => (
                  <button
                    key={option.value}
                    onClick={() => setMood(option.value)}
                    className={cn(
                      'flex flex-col items-center gap-1 p-3 rounded-lg transition-all flex-1',
                      mood === option.value
                        ? 'bg-primary/10 ring-2 ring-primary'
                        : 'hover:bg-muted'
                    )}
                  >
                    <span className="text-2xl">{option.emoji}</span>
                    <span className="text-xs text-muted-foreground">{option.label}</span>
                  </button>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Journal Entry */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <BookOpen className="h-4 w-4" />
                Journal Entry
              </CardTitle>
            </CardHeader>
            <CardContent>
              <textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Write about your day..."
                className="w-full min-h-[200px] p-3 rounded-lg border bg-background resize-none focus:outline-none focus:ring-2 focus:ring-ring"
              />
              <div className="flex justify-end mt-4">
                <Button onClick={handleSave} disabled={isSaving}>
                  {isSaving ? 'Saving...' : entry ? 'Update Entry' : 'Save Entry'}
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Mood Trend Chart */}
          <TrendChart
            title="Mood Trend"
            data={moodTrendData}
            color="hsl(var(--mood-great))"
            unit=""
            loading={trendLoading}
            onRangeChange={setTrendDays}
          />
        </>
      )}
    </div>
  );
}
