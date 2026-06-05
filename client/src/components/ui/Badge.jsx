import { cn } from '@/lib/utils';

const variants = {
  default: 'bg-primary/10 text-primary dark:bg-primary/20',
  success: 'bg-success/10 text-green-700 dark:text-green-400',
  warning: 'bg-warning/10 text-amber-700 dark:text-amber-400',
  danger: 'bg-danger/10 text-red-700 dark:text-red-400',
  secondary: 'bg-muted text-muted-foreground dark:bg-slate-700',
  outline: 'border border-border text-foreground dark:border-slate-600',
};

export function Badge({ className, variant = 'default', children, ...props }) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium transition-colors',
        variants[variant],
        className
      )}
      {...props}
    >
      {children}
    </span>
  );
}

export function statusToBadgeVariant(status) {
  const map = {
    ACTIVE: 'success',
    PAID: 'success',
    DELIVERED: 'success',
    PRESENT: 'success',
    PENDING: 'warning',
    GENERATED: 'warning',
    SENT: 'warning',
    SUSPENDED: 'danger',
    PAUSED: 'secondary',
    MISSED: 'danger',
    FAILED: 'danger',
    OVERDUE: 'danger',
    CANCELLED: 'secondary',
    DRAFT: 'secondary',
  };
  return map[status] || 'default';
}
