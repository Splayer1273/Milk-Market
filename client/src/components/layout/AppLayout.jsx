import { Outlet, useLocation } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { useAuth } from '@/contexts/AuthContext';
import { getNavForRole } from '@/config/navigation';
import { Sidebar } from './Sidebar';
import { BottomNav } from './BottomNav';
import { Header } from './Header';
import { PageTransition } from '@/components/shared/PageTransition';

export function AppLayout() {
  const location = useLocation();
  const { user } = useAuth();
  const { main, more, sidebar } = getNavForRole(user?.role);

  return (
    <div className="min-h-screen bg-background dark:bg-slate-900">
      <Sidebar items={sidebar} />
      <div className="md:pl-64 flex flex-col min-h-screen">
        <Header />
        <main className="flex-1">
          <AnimatePresence mode="wait">
            <PageTransition key={location.pathname} className="page-container">
              <Outlet />
            </PageTransition>
          </AnimatePresence>
        </main>
      </div>
      <BottomNav mainItems={main} moreItems={more} />
    </div>
  );
}
