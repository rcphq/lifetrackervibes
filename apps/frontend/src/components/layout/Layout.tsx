import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { MobileNav } from './MobileNav';
import { OfflineIndicator } from '@/components/OfflineIndicator';

export function Layout() {
  return (
    <div className="min-h-screen bg-background">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-50 hidden w-64 border-r bg-card md:block">
        <Sidebar />
      </aside>

      {/* Main content */}
      <main className="md:pl-64">
        <div className="container mx-auto max-w-5xl px-4 py-6 pb-20 md:pb-6">
          <Outlet />
        </div>
      </main>

      {/* Mobile bottom navigation */}
      <MobileNav />

      {/* Offline indicator */}
      <OfflineIndicator />
    </div>
  );
}
