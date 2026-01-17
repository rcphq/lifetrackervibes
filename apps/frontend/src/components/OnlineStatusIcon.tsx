import { Wifi, WifiOff } from 'lucide-react';
import { useOnlineStatus } from '@/hooks/useOnlineStatus';
import { cn } from '@/lib/utils';

interface OnlineStatusIconProps {
  className?: string;
  showWhenOnline?: boolean;
}

/**
 * Small icon showing online/offline status
 * Can be placed in header or sidebar
 */
export function OnlineStatusIcon({
  className,
  showWhenOnline = false,
}: OnlineStatusIconProps) {
  const { isOnline } = useOnlineStatus();

  // Hide when online unless explicitly requested
  if (isOnline && !showWhenOnline) {
    return null;
  }

  return (
    <div
      className={cn(
        'flex items-center justify-center',
        isOnline ? 'text-habit-complete' : 'text-destructive',
        className
      )}
      title={isOnline ? 'Online' : 'Offline - some features unavailable'}
    >
      {isOnline ? (
        <Wifi className="h-4 w-4" />
      ) : (
        <WifiOff className="h-4 w-4 animate-pulse" />
      )}
    </div>
  );
}
