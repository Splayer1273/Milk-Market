import { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from './Button';

export function Sheet({ open, onOpenChange, title, description, side = 'bottom', children, className }) {
  useEffect(() => {
    if (open) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [open]);

  const sideClasses = {
    bottom: 'inset-x-0 bottom-0 rounded-t-2xl max-h-[85vh]',
    right: 'inset-y-0 right-0 h-full w-full max-w-sm rounded-l-2xl',
    left: 'inset-y-0 left-0 h-full w-full max-w-sm rounded-r-2xl',
  };

  const motionProps = {
    bottom: { initial: { y: '100%' }, animate: { y: 0 }, exit: { y: '100%' } },
    right: { initial: { x: '100%' }, animate: { x: 0 }, exit: { x: '100%' } },
    left: { initial: { x: '-100%' }, animate: { x: 0 }, exit: { x: '-100%' } },
  };

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm"
            onClick={() => onOpenChange?.(false)}
          />
          <motion.div
            {...motionProps[side]}
            transition={{ type: 'spring', damping: 28, stiffness: 320 }}
            className={cn(
              'fixed z-50 flex flex-col bg-white shadow-elevated dark:bg-slate-900',
              'border border-border dark:border-slate-700 safe-bottom',
              sideClasses[side],
              className
            )}
          >
            <div className="flex items-center justify-between border-b border-border px-4 py-3 dark:border-slate-700">
              <div>
                {title && <h2 className="text-lg font-semibold">{title}</h2>}
                {description && (
                  <p className="text-sm text-muted-foreground">{description}</p>
                )}
              </div>
              <Button variant="ghost" size="icon" onClick={() => onOpenChange?.(false)}>
                <X className="h-5 w-5" />
              </Button>
            </div>
            <div className="flex-1 overflow-y-auto p-4 scrollbar-thin">{children}</div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
