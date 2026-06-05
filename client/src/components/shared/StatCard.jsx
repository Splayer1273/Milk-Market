import { Card, CardContent } from '@/components/ui/Card';
import { cn } from '@/lib/utils';

export function StatCard({ label, value, icon: Icon, trend, className, variant = 'default' }) {
  const accents = {
    default: 'text-primary',
    success: 'text-success',
    warning: 'text-warning',
    danger: 'text-danger',
  };

  return (
    <Card className={cn('overflow-hidden', className)}>
      <CardContent className="p-4 md:p-5">
        <div className="flex items-start justify-between gap-2">
          <div className="space-y-1 min-w-0">
            <p className="stat-label">{label}</p>
            <p className="stat-value truncate">{value}</p>
            {trend && (
              <p className="text-xs text-muted-foreground">{trend}</p>
            )}
          </div>
          {Icon && (
            <div
              className={cn(
                'flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10',
                accents[variant]
              )}
            >
              <Icon className="h-5 w-5" />
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
