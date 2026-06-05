import { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { Menu } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Sheet } from '@/components/ui/Sheet';

export function BottomNav({ mainItems, moreItems = [] }) {
  const [moreOpen, setMoreOpen] = useState(false);
  const showMore = moreItems.length > 0;

  return (
    <>
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-40 border-t border-border bg-white/95 backdrop-blur-md safe-bottom dark:bg-slate-900/95 dark:border-slate-700">
        <div className="flex items-center justify-around h-16 px-1">
          {mainItems.slice(0, showMore ? 4 : 5).map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                cn(
                  'flex flex-col items-center justify-center gap-0.5 flex-1 py-1 text-[10px] font-medium transition-colors min-w-0',
                  isActive ? 'text-primary' : 'text-muted-foreground'
                )
              }
            >
              <Icon className="h-5 w-5" />
              <span className="truncate max-w-full px-0.5">{label}</span>
            </NavLink>
          ))}
          {showMore && (
            <button
              type="button"
              onClick={() => setMoreOpen(true)}
              className="flex flex-col items-center justify-center gap-0.5 flex-1 py-1 text-[10px] font-medium text-muted-foreground"
            >
              <Menu className="h-5 w-5" />
              <span>More</span>
            </button>
          )}
        </div>
      </nav>

      <Sheet open={moreOpen} onOpenChange={setMoreOpen} title="More" side="bottom">
        <div className="grid grid-cols-2 gap-2">
          {moreItems.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              onClick={() => setMoreOpen(false)}
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-3 rounded-xl border p-4 transition-colors',
                  isActive
                    ? 'border-primary bg-primary/5 text-primary'
                    : 'border-border hover:bg-muted dark:border-slate-700'
                )
              }
            >
              <Icon className="h-5 w-5" />
              <span className="font-medium">{label}</span>
            </NavLink>
          ))}
        </div>
      </Sheet>
    </>
  );
}
