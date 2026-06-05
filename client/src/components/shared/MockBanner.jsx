import { Badge } from '@/components/ui/Badge';

export function MockBanner({ show }) {
  if (!show) return null;
  return (
    <div className="mb-4 flex items-center gap-2 rounded-lg border border-warning/30 bg-warning/5 px-3 py-2 text-sm text-amber-800 dark:text-amber-200">
      <Badge variant="warning">Demo data</Badge>
      <span>API unavailable — showing sample data.</span>
    </div>
  );
}
