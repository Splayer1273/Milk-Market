import { useLocation } from 'react-router-dom';
import { Moon, Sun, Bell } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { useTheme } from '@/hooks/useTheme';

const titles = {
  '/dashboard': 'Dashboard',
  '/customers': 'Customers',
  '/workers': 'Workers',
  '/vendors': 'Vendors',
  '/inventory': 'Inventory',
  '/deliveries': 'Deliveries',
  '/billing': 'Billing',
  '/payments': 'Payments',
  '/reports': 'Reports',
  '/expenses': 'Expenses',
  '/purchases': 'Purchases',
  '/profile': 'Profile',
};

export function Header() {
  const { pathname } = useLocation();
  const { dark, toggle } = useTheme();
  const title = titles[pathname] || 'MilkFlow';

  return (
    <header className="sticky top-0 z-20 flex h-14 md:h-16 items-center justify-between border-b border-border bg-white/80 backdrop-blur-md px-4 md:px-6 dark:bg-slate-900/80 dark:border-slate-700">
      <div className="md:hidden">
        <h1 className="text-lg font-semibold">{title}</h1>
      </div>
      <div className="hidden md:block">
        <h1 className="text-xl font-semibold tracking-tight">{title}</h1>
      </div>
      <div className="flex items-center gap-1">
        <Button variant="ghost" size="icon" aria-label="Notifications">
          <Bell className="h-5 w-5" />
        </Button>
        <Button variant="ghost" size="icon" onClick={toggle} aria-label="Toggle theme">
          {dark ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
        </Button>
      </div>
    </header>
  );
}
