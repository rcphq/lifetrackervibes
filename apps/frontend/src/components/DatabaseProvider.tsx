import { useEffect, useState } from 'react';
import { seedFromServer, isDatabaseSeeded } from '@/lib/db';

interface DatabaseProviderProps {
  children: React.ReactNode;
}

/**
 * Ensures the local database is seeded from the server before rendering children.
 * On first load (or after logout), fetches all data from the server and stores it in IndexedDB.
 */
export function DatabaseProvider({ children }: DatabaseProviderProps) {
  const [isReady, setIsReady] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const initDatabase = async () => {
      try {
        // Check if already seeded
        const seeded = await isDatabaseSeeded();
        if (seeded) {
          console.log('[DatabaseProvider] Database already seeded');
          setIsReady(true);
          return;
        }

        // Seed from server
        console.log('[DatabaseProvider] Seeding database from server...');
        await seedFromServer();
        console.log('[DatabaseProvider] Database seeded successfully');
        setIsReady(true);
      } catch (err) {
        console.error('[DatabaseProvider] Failed to seed database:', err);
        setError(err instanceof Error ? err.message : 'Failed to load data');
      }
    };

    initDatabase();
  }, []);

  if (error) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center max-w-md p-6">
          <div className="text-destructive text-lg font-semibold mb-2">
            Failed to load data
          </div>
          <p className="text-muted-foreground mb-4">{error}</p>
          <p className="text-sm text-muted-foreground">
            Please check your internet connection and try refreshing the page.
          </p>
          <button
            className="mt-4 px-4 py-2 bg-primary text-primary-foreground rounded-lg"
            onClick={() => window.location.reload()}
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  if (!isReady) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4" />
          <p className="text-muted-foreground">Loading your data...</p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
