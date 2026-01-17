import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '@/hooks/useOnlineStatus';
import { cn } from '@/lib/utils';

/**
 * Floating pill at the bottom-left that shows when offline
 */
export function OfflineIndicator() {
  const { isOnline } = useOnlineStatus();

  if (isOnline) {
    return null;
  }

  return (
    <div
      className={cn(
        'fixed bottom-20 left-4 md:bottom-4 z-50',
        'flex items-center gap-2 px-3 py-2 rounded-full',
        'bg-destructive text-destructive-foreground',
        'shadow-lg animate-in slide-in-from-left duration-300'
      )}
    >
      <WifiOff className="h-4 w-4" />
      <span className="text-sm font-medium">Offline</span>
    </div>
  );
}
