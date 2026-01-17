import { Button } from '@/components/ui/button';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { formatDate, getTodayISO } from '@/lib/utils';

interface DateNavigatorProps {
  selectedDate: string;
  onDateChange: (date: string) => void;
  allowFuture?: boolean;
}

export function DateNavigator({ selectedDate, onDateChange, allowFuture = false }: DateNavigatorProps) {
  const today = getTodayISO();
  const isToday = selectedDate === today;
  const isFuture = selectedDate > today;

  const changeDate = (days: number) => {
    const date = new Date(selectedDate);
    date.setDate(date.getDate() + days);
    const newDate = date.toISOString().split('T')[0];

    if (!allowFuture && newDate > today) {
      return;
    }

    onDateChange(newDate);
  };

  const canGoForward = allowFuture || selectedDate < today;

  return (
    <div className="flex items-center gap-2">
      <Button variant="outline" size="icon" onClick={() => changeDate(-1)}>
        <ChevronLeft className="h-4 w-4" />
      </Button>
      <Button
        variant="outline"
        size="sm"
        onClick={() => onDateChange(today)}
        disabled={isToday}
        className="min-w-[80px]"
      >
        {isToday ? 'Today' : formatDate(selectedDate, 'short')}
      </Button>
      <Button
        variant="outline"
        size="icon"
        onClick={() => changeDate(1)}
        disabled={!canGoForward}
      >
        <ChevronRight className="h-4 w-4" />
      </Button>
    </div>
  );
}
