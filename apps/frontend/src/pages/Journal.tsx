import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { BookOpen, ChevronLeft, ChevronRight } from 'lucide-react';
import { api } from '@/lib/api';
import { formatDate, getTodayISO } from '@/lib/utils';
import { cn } from '@/lib/utils';

interface JournalEntry {
  id: string;
  date: string;
  content?: string;
  mood?: number;
  moodNote?: string;
  tags?: string[];
}

const MOOD_OPTIONS = [
  { value: 1, emoji: '😢', label: 'Terrible' },
  { value: 2, emoji: '😔', label: 'Bad' },
  { value: 3, emoji: '😐', label: 'Okay' },
  { value: 4, emoji: '😊', label: 'Good' },
  { value: 5, emoji: '😄', label: 'Great' },
];

export function Journal() {
  const [selectedDate, setSelectedDate] = useState(getTodayISO());
  const [entry, setEntry] = useState<JournalEntry | null>(null);
  const [content, setContent] = useState('');
  const [mood, setMood] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    loadEntry(selectedDate);
  }, [selectedDate]);

  const loadEntry = async (date: string) => {
    setIsLoading(true);
    try {
      const data = await api.getJournalByDate(date) as JournalEntry | null;
      setEntry(data);
      setContent(data?.content || '');
      setMood(data?.mood || null);
    } catch (error) {
      console.error('Failed to load entry:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const saveEntry = async () => {
    if (!content && !mood) return;

    setIsSaving(true);
    try {
      if (entry) {
        await api.updateJournalEntry(entry.id, { content, mood });
      } else {
        await api.createJournalEntry({
          date: selectedDate,
          content,
          mood,
        });
      }
      await loadEntry(selectedDate);
    } catch (error) {
      console.error('Failed to save entry:', error);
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
                <Button onClick={saveEntry} disabled={isSaving}>
                  {isSaving ? 'Saving...' : entry ? 'Update Entry' : 'Save Entry'}
                </Button>
              </div>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
